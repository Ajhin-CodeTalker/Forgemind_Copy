"""Pure offline preparation/evaluation regression checks; no models or network."""
import csv
import importlib.util
from pathlib import Path
import tempfile
import unittest
import subprocess
import sys

SCRIPTS = Path(__file__).resolve().parents[1] / 'scripts'

def load(name):
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

workbench = load('dataset_workbench')
evaluation = load('score_attire_recognition')

class DatasetChecks(unittest.TestCase):
    def test_default_training_refuses_unreviewed_rows_without_writing_a_model(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            source=root/'labels.csv'
            source.write_text('label,labeler_id,label_source,review_status\nexact,,rule,confirmed\n')
            output=root/'candidate.joblib'
            result=subprocess.run([sys.executable,str(SCRIPTS/'train_matcher.py'),'--labels',str(source),'--output',str(output)],capture_output=True,text=True)
            self.assertEqual(result.returncode,2)
            self.assertIn('NOT TRAINED',result.stdout)
            self.assertFalse(output.exists())

    def test_existing_candidate_is_preserved(self):
        with tempfile.TemporaryDirectory() as directory:
            output=Path(directory)/'existing.joblib'
            output.write_bytes(b'existing-model')
            result=subprocess.run([sys.executable,str(SCRIPTS/'train_matcher.py'),'--output',str(output)],capture_output=True,text=True)
            self.assertEqual(result.returncode,2)
            self.assertEqual(output.read_bytes(),b'existing-model')

    def test_review_worksheet_preserves_original_and_does_not_invent_labels(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / 'source.csv'
            source.write_text('variant_slug,item_name,label,labeler_id\ncoat,"coat, blue",,\n')
            before = source.read_bytes()
            summary = workbench.prepare_labels(source, root / 'review.csv')
            self.assertEqual(source.read_bytes(), before)
            self.assertEqual(summary['human_labels_created'], 0)
            with (root / 'review.csv').open() as stream:
                rows = list(csv.DictReader(stream))
            self.assertEqual(rows[0]['label'], '')
            self.assertEqual(rows[0]['item_name'], 'coat, blue')
            self.assertEqual(rows[0]['split_group'], 'coat')
            with self.assertRaises(FileExistsError):
                workbench.prepare_labels(source, root / 'review.csv')

    def test_exact_duplicate_scan_reports_and_preserves_files(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'A').mkdir(); (root / 'B').mkdir()
            (root / 'A' / 'test.csv').write_text('same')
            (root / 'B' / 'test (1).csv').write_text('same')
            result = workbench.inspect(root)
            self.assertEqual(len(result['exact_duplicate_groups']), 1)
            self.assertTrue((root / 'B' / 'test (1).csv').exists())

class RecognitionChecks(unittest.TestCase):
    def labels(self, pieces=None):
        return {'version':1,'split':'test','reviewed_by':'synthetic unit test only',
            'images':[{'image_sha256':'a'*64,'pieces':pieces or [{'name':'coat'},{'name':'belt'},{'name':'boots'}]}]}

    def test_empty_labels_never_claim_accuracy(self):
        result = evaluation.score({'version':1,'split':'test','images':[]},{'images':[]})
        self.assertIsNone(result['recall']); self.assertFalse(result['target_met'])

    def test_missing_predictions_count_as_missed_pieces(self):
        result = evaluation.score(self.labels(), {'images':[]})
        self.assertEqual(result['counts']['fn'],3)
        self.assertEqual(result['recall'],0)

    def test_misses_and_hallucinations_are_both_counted(self):
        predicted = {'images':[{'image_sha256':'a'*64,'pieces':[{'name':'coat'},{'name':'belt'},{'name':'cape'}]}]}
        result = evaluation.score(self.labels(),predicted)
        self.assertEqual(result['counts'],{'tp':2,'fp':1,'fn':1})
        self.assertAlmostEqual(result['recall'],2/3)
        self.assertFalse(result['target_met'])

    def test_duplicates_are_not_multiple_true_positives(self):
        predicted = {'images':[{'image_sha256':'a'*64,'pieces':[{'name':'coat'},{'name':'coat'}]}]}
        result = evaluation.score(self.labels(),predicted)
        self.assertEqual(result['counts']['tp'],1); self.assertEqual(result['counts']['fp'],1)

    def test_alias_matching_is_one_to_one_and_order_independent(self):
        labels = self.labels([{'name':'outer coat','aliases':['coat']},{'name':'undercoat','aliases':['coat','inner coat']}])
        predicted = {'images':[{'image_sha256':'a'*64,'pieces':[{'name':'coat'},{'name':'outer coat'}]}]}
        self.assertEqual(evaluation.score(labels,predicted)['counts']['tp'],2)

    def test_training_overlap_and_unreviewed_labels_refused(self):
        labels = self.labels(); labels['training_image_hashes']=['a'*64]
        with self.assertRaises(ValueError): evaluation.score(labels,{'images':[]})
        labels = self.labels(); labels['reviewed_by']=''
        with self.assertRaises(ValueError): evaluation.score(labels,{'images':[]})

    def test_prediction_for_unknown_image_is_refused(self):
        with self.assertRaises(ValueError):
            evaluation.score(self.labels(),{'images':[{'image_sha256':'b'*64,'pieces':[]}]})

    def test_small_perfect_test_is_not_certification(self):
        predicted={'images':[{'image_sha256':'a'*64,'pieces':[{'name':'coat'},{'name':'belt'},{'name':'boots'}]}]}
        result=evaluation.score(self.labels(),predicted)
        self.assertEqual(result['f1'],1)
        self.assertFalse(result['minimum_evaluation_size_met'])
        self.assertFalse(result['target_met'])

if __name__ == '__main__':
    unittest.main()
