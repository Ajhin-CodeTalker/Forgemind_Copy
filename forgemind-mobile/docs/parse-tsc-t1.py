#!/usr/bin/env python3
"""Parse TypeScript diagnostics and generate counts by folder."""

import re
from collections import defaultdict
from pathlib import Path

def parse_tsc_output(filename):
    """Parse tsc output and extract unique diagnostics."""
    pattern = re.compile(r'^(.+?)\((\d+),(\d+)\): error (TS\d+): (.+)$')
    
    diagnostics = []
    errors_by_file = defaultdict(list)
    errors_by_code = defaultdict(int)
    errors_by_folder = defaultdict(set)
    
    with open(filename, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            match = pattern.match(line)
            if match:
                file, line_no, col, code, message = match.groups()
                # Store unique diagnostic
                diag = {
                    'file': file,
                    'line': int(line_no),
                    'col': int(col),
                    'code': code,
                    'message': message
                }
                diagnostics.append(diag)
                
                # Count by file
                errors_by_file[file].append(code)
                
                # Count by code
                errors_by_code[code] += 1
                
                # Determine folder
                if file.startswith('__tests__/'):
                    folder = '__tests__'
                elif file.startswith('tests/'):
                    folder = 'tests'
                elif file.startswith('src/'):
                    folder = 'src'
                elif file.startswith('docs/evidence/'):
                    folder = 'docs/evidence'
                elif file.startswith('scripts-backup/'):
                    folder = 'scripts-backup'
                elif file.startswith('tools/'):
                    folder = 'tools'
                else:
                    folder = 'other'
                
                # Use file+code as unique key
                errors_by_folder[folder].add((file, code))
    
    return diagnostics, errors_by_file, errors_by_code, errors_by_folder

def main():
    diagnostics, by_file, by_code, by_folder = parse_tsc_output('docs/tsc-t1.txt')
    
    print(f"Total diagnostic lines: {len(diagnostics)}")
    print(f"\nUnique diagnostics by folder:")
    
    folder_counts = {}
    for folder in ['src', '__tests__', 'tests', 'docs/evidence', 'scripts-backup', 'tools', 'other']:
        if folder in by_folder:
            count = len(by_folder[folder])
            folder_counts[folder] = count
            print(f"  {folder}: {count}")
    
    total = sum(folder_counts.values())
    print(f"  TOTAL: {total}")
    
    print(f"\nTop error codes:")
    for code, count in sorted(by_code.items(), key=lambda x: x[1], reverse=True)[:10]:
        print(f"  {code}: {count}")
    
    print(f"\nFiles with most errors:")
    for file, codes in sorted(by_file.items(), key=lambda x: len(x[1]), reverse=True)[:10]:
        print(f"  {file}: {len(codes)} errors")

if __name__ == '__main__':
    main()
