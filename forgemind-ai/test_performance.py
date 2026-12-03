"""Performance metrics for SegFormer."""
import sys
import time
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'src'))

from segmentation import ClothingParser, MODEL_DIR

TEST_IMAGE = ROOT.parent / 'forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_1.jpg'

def get_dir_size(path):
    """Get total size of directory in bytes."""
    total = 0
    for entry in path.rglob('*'):
        if entry.is_file():
            total += entry.stat().st_size
    return total

def measure_performance():
    print("Performance Metrics\n" + "="*60)
    
    # Model size on disk
    if MODEL_DIR.exists():
        model_size = get_dir_size(MODEL_DIR)
        print(f"Model size on disk: {model_size / 1_000_000:.2f} MB")
    else:
        print("Model directory not found")
    
    # Dependency versions (from requirements)
    try:
        import torch, transformers, mediapipe, scipy
        print(f"\nDependency versions:")
        print(f"  torch: {torch.__version__}")
        print(f"  transformers: {transformers.__version__}")
        print(f"  mediapipe: {mediapipe.__version__}")
        print(f"  scipy: {scipy.__version__}")
    except ImportError as e:
        print(f"  Could not check versions: {e}")
    
    # Load time
    print(f"\nModel load time:")
    
    t0 = time.monotonic()
    parser = ClothingParser()
    t1 = time.monotonic()
    
    load_time = t1 - t0
    
    print(f"  Warm load: {load_time:.3f}s")
    print(f"  (Memory measurement requires psutil - not installed)")
    
    if not parser.is_loaded():
        print(f"  ERROR: Model failed to load: {parser.get_error()}")
        return
    
    # Inference time
    if TEST_IMAGE.exists():
        print(f"\nInference time ({TEST_IMAGE.name}):")
        image = Image.open(TEST_IMAGE).convert('RGB')
        
        times = []
        for i in range(5):
            t0 = time.monotonic()
            result = parser.parse(image, postprocess=True)
            t1 = time.monotonic()
            times.append(t1 - t0)
            if i == 0 and result:
                print(f"  First run (includes warmup): {times[0]:.3f}s")
        
        if len(times) > 1:
            print(f"  Min: {min(times[1:]):.3f}s")
            print(f"  Avg: {sum(times[1:]) / len(times[1:]):.3f}s")
            print(f"  Max: {max(times[1:]):.3f}s")
    
    # Machine specs
    import platform
    print(f"\nMachine specs:")
    print(f"  OS: {platform.system()} {platform.release()}")
    print(f"  CPU: {platform.processor()}")
    
    # Checksums
    print(f"\nChecksums:")
    config_file = MODEL_DIR / 'config.json'
    model_file = MODEL_DIR / 'pytorch_model.bin'
    if config_file.exists():
        from segmentation import compute_checksum
        config_checksum = compute_checksum(config_file)
        print(f"  config.json: {config_checksum}")
        
        # Save to docs
        docs_path = ROOT / 'docs/evidence/brief-to-wear/model_checksums.txt'
        with open(docs_path, 'w') as f:
            f.write(f"SegFormer B2 Clothes Model Checksums\n")
            f.write(f"config.json: {config_checksum}\n")
            if model_file.exists():
                model_checksum = compute_checksum(model_file)
                f.write(f"pytorch_model.bin: {model_checksum}\n")
                print(f"  pytorch_model.bin: {model_checksum}")
            f.write(f"\nModel: mattmdjaga/segformer_b2_clothes\n")
            f.write(f"Classes: 0-17 (ATR dataset)\n")
        print(f"\n✓ Checksums saved to {docs_path}")

if __name__ == '__main__':
    measure_performance()
