import pathlib,json,re,csv,hashlib
root=pathlib.Path.cwd();p=root/'docs/evidence/SYSTEM-AUDIT-2026-11-16';manifest=json.loads((p/'document-manifest.json').read_text()); csvrows=list(csv.DictReader((p/'requirements.csv').open(encoding='utf-8-sig')))
reports=[root/'docs/reports/SYSTEM-AUDIT-2026-11-16.md',root/'docs/reports/SYSTEM-AUDIT-2026-11-16-SOURCES.md'];broken=[]
for f in reports:
 for link in [a or b for a,b in re.findall(r'\]\((?:<([^>]+)>|([^()\n]+))\)',f.read_text(encoding='utf-8-sig'))]:
  link=link.strip('<>')
  if link.startswith('http'):continue
  if not (f.parent/link).exists():broken.append({'report':f.name,'link':link})
missing=[]
for r in csvrows:
 if r['implementation_path'].startswith('forgemind-') and not (root/r['implementation_path']).exists():missing.append(r['implementation_path'])
checks={'document_files':len(manifest),'distinct_hashes':len({r['sha256']for r in manifest}),'all_original_documents_unchanged':all(hashlib.sha256((root/r['path']).read_bytes()).hexdigest()==r['sha256']for r in manifest),'requirement_rows':len(csvrows),'unique_requirement_ids':len({r['requirement_id']for r in csvrows}),'missing_implementation_paths':missing,'broken_local_links':broken,'source_evidence_unchanged':all(hashlib.sha256((root/e['file']).read_bytes()).hexdigest()==e['sha256']for e in json.loads((p/'source-evidence.json').read_text())),'live_ai_calls':0,'new_runtime_checks':['synthetic pure registration validator only'],'prior_functionality_tests_rerun':False,'pdf_visual_limit':'D09 six pages unreadable via text extraction; full visual proofreading not performed'}
(p/'validation.json').write_text(json.dumps(checks,indent=2));print(json.dumps(checks,indent=2))
