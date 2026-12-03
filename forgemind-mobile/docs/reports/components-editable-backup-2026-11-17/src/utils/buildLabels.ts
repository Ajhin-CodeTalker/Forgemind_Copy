/** Display labels only. Stored values stay unchanged. */
export function buildLabel(value: unknown, kind: 'value' | 'choice' | 'name' = 'value'): string {
 const raw=typeof value==='string'?value.trim():''; const key=raw.toLowerCase();
 const choices: Record<string,string>={own:'I own it',make:'I will make it',buy:'I will buy it',alter:'I will alter it',commission:'Commission it'};
 const labels: Record<string,string>={pending:'Not started',in_progress:'In progress',completed:'Done',skipped:'Skipped',sourcing:'Find and buy',normal:'Normal priority',high:'High priority',low:'Low priority',accepted:'Accepted',rejected:'Rejected',own:'Own',make:'Make',buy:'Buy',alter:'Alter',commission:'Commission',preparation:'Preparation',cutting:'Cutting',assembly:'Assembly',fitting:'Fitting',finishing:'Finishing',research:'Research',planning:'Planning',readiness:'Check readiness',materials:'Prepare materials',design:'Design','mock-up':'Make a sample',construction:'Build',testing:'Test wear',buffer:'Time for corrections',packing:'Pack'};
 if(kind==='choice')return choices[key]??'Choose an approach';
 if(kind==='name')return raw&&!/[_:]|[a-z]+-\d+-[a-z0-9]+/i.test(raw)?raw.charAt(0).toUpperCase()+raw.slice(1):'Unnamed piece';
 return labels[key]??'Not set yet';
}
