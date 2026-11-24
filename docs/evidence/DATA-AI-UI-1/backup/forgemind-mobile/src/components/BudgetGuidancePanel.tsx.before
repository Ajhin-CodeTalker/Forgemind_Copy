import React, { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, ConfirmationModal } from './index';
import { getAiProvider, type AiProvider } from '../services/AiProviderService';
import { CONSENT_TEXT } from '../constants/consentText';
import { useTheme } from '../contexts/ThemeContext';
import { createBudgetGuidance } from '../services/BudgetGuidanceService';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { budgetError, MAX_CARDS, type BudgetOption, type BudgetProposal, type BudgetFeasibility, type BudgetReasoning } from '../utils/budgetGuidance';
import { ownedSlots, planInput, toCentavos, toPesos } from '../utils/budgetAdapter';
import type { Project } from '../types/projects';
import type { ReferenceReview } from '../types/referenceExtraction';
import type { SharedProjectContext } from '../utils/sharedProjectContext';
import { Collapsible } from './reference/Collapsible';
import { currentBudgetAssessment } from '../utils/currentBudgetAssessment';
import { referenceReviewCurrent } from '../utils/referenceRecovery';

const labels: Record<BudgetOption['kind'], string> = { rebalance: 'Rebalance', raise_total: 'Raise total', cheaper_material: 'Cheaper option', accept_overspend: 'Accept overspend' };
const money = (value: number) => `PHP ${toPesos(value).toFixed(2)}`;

export function BudgetGuidancePanel({ account, project, shared, referenceLoading = false, onChanged, onReplaceReference, onReviewComponents }: { account: string; project: Project; shared?: SharedProjectContext | null; referenceLoading?: boolean; onChanged?: () => void; onReplaceReference?: () => void; onReviewComponents?: () => void }) {
  const { themeColors: c } = useTheme();
  const controller = useMemo(() => createBudgetGuidance(account, project.project_id), [account, project.project_id]);
  const [, render] = useState(0);
  const refresh = () => render(n => n + 1);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState<ReferenceReview | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [proposal, setProposal] = useState<BudgetProposal | null>(null);
  const [assessment, setAssessment] = useState<(BudgetFeasibility & { plan_id: string; review_revision:string }) | null>(null);
  const [assessing, setAssessing] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [provider, setProvider] = useState<AiProvider>('unknown');
  const planningConsent = provider === 'unknown' ? null : CONSENT_TEXT.planning(provider, 'budget');
  useEffect(() => {
    let active = true;
    void getAiProvider().then(value => { if (active) setProvider(value); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (aiConsent ? provider === 'unknown' : false) {
      setAiConsent(false); controller.error = 'AI is not available right now. You can add tasks yourself or use Prepare local task proposal.'; refresh();
    }
  }, [aiConsent, provider, controller]);
  const [explaining, setExplaining] = useState(false);
  const [reasoning, setReasoning] = useState<(BudgetReasoning & { plan_id: string }) | null>(null);
  useEffect(() => { setAiConsent(false); setReasoning(null); setAssessment(null); }, [controller]);
  const [showParts, setShowParts] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [slot, setSlot] = useState('');
  const [alternativeSlot, setAlternativeSlot] = useState(''), [alternativePrice, setAlternativePrice] = useState(''), [alternativeSource, setAlternativeSource] = useState('');
  const [costName, setCostName] = useState('');
  const [history, setHistory] = useState<{ version: number; reason: string; created_at: string }[]>([]);
  useEffect(() => {
    let active = true;
    void (async () => {
      await controller.load();
      let found: ReferenceReview | null = null;
      try { found = await referenceReviews.load(account, project.reference_brief_id ?? project.project_id); }
      catch { if (active) setReviewNote('Confirmed components could not be read. No owned slots applied.'); }
      if (active) { setReview(found); setLoading(false); refresh(); }
    })();
    return () => { active = false; };
  }, [controller, account, project.reference_brief_id, project.project_id]);
  const current = controller.current;
  const activeReview = referenceLoading ? null : shared === undefined ? review : shared && referenceReviewCurrent(shared.briefing, shared.review) ? shared.review : null;
  const reviewRevision=JSON.stringify(activeReview);
  useEffect(()=>{setAssessment(null);setReasoning(null);},[reviewRevision]);
  const parts = Object.entries(current?.state.slots ?? {});
  const over = parts.filter(([, value]) => value.status === 'over');
  const options = proposal?.version === current?.version ? proposal?.proposal.options ?? [] : [];
  const fail = (error: unknown) => { controller.error = budgetError(error); refresh(); };
  const prepareCreate = () => {
    try {
      if (shared === null) throw new Error('Reload shared project information before creating allocations.');
      if (!activeReview?.confirmed || !activeReview.components.length) throw new Error('Confirm costume components before creating allocations.');
      controller.propose({ path: '/', body: planInput(project, activeReview), title: 'Create component budget guidance' }); refresh();
    }
    catch (error) { fail(error); }
  };
  const prepareSpend = (id: string, operation: 'add_expense' | 'set_actual_total' | 'set_ceiling' | 'set_confirmed_price') => {
    try {
      if (!current || !/^\d+(?:\.\d{1,2})?$/.test(inputs[id] ?? '')) throw new Error('Enter spending in pesos with up to two decimals.');
      const amount = toCentavos(Number(inputs[id]));
      if (operation === 'add_expense' && !amount) throw new Error('An added expense must be greater than zero.');
      const names = { add_expense: 'Add expense', set_actual_total: 'Set actual spending total', set_ceiling: 'Set spending ceiling', set_confirmed_price: 'Set confirmed price' };
      controller.propose({ path: `/${current.plan.id}/${operation}`, body: { expected_version: current.version, slot_id: id, amount }, title: `${names[operation]}: ${current.state.slots[id].label ?? id}` }); refresh();
    } catch (error) { fail(error); }
  };
  const prepareOption = (option: BudgetOption) => {
    if (!current || option.kind === 'cheaper_material') return;
    const chosen = slot || over[0]?.[0];
    if (option.kind === 'accept_overspend' && !chosen) { fail(new Error('Select an over-budget part.')); return; }
    controller.propose({ path: `/${current.plan.id}/accept`, body: { expected_version: current.version, kind: option.kind, ...(option.kind === 'accept_overspend' ? { slot_id: chosen } : {}) }, title: `${labels[option.kind]}${option.kind === 'accept_overspend' ? ` for ${chosen}` : ''}` }); refresh();
  };
  const confirm = async () => {
    try {
    if (controller.pending?.path === '/' || controller.pending?.path.endsWith('/components')) {
      if (referenceLoading || !activeReview?.confirmed || JSON.stringify(controller.pending.body.components) !== JSON.stringify(planInput(project, activeReview).components)) {
        controller.cancel(); fail(new Error('Components changed or are still loading. Review the current components before saving allocations.')); return;
      }
    }
    } catch (error) { controller.cancel(); fail(error); return; }
    const task = controller.confirm(); refresh(); await task;
    setProposal(null); refresh();
    if (!controller.error) { setInputs({}); setCostName(''); onChanged?.(); }
  };
  const pendingAmount = controller.pending?.body.amount;
  const confirmationDetail = typeof pendingAmount === 'number' ? ` ${controller.pending?.title}: ${money(pendingAmount)}. ${controller.pending?.path.endsWith('/add_expense') ? 'This amount is added to actual spending.' : 'This replaces that value; it is not added.'}` : '';
  return <View style={{ gap: 12 }}>
    <Text style={{ color: c.text, fontSize: 20 }}>Budget guidance</Text>
    <Text style={{ color: c.textSecondary }}>typical guidance — ceilings use weighted budget rules, not price quotes. Record a supplier quote to confirm a price, or an expense to track spending.</Text>
    {!current ? <Text style={{ color: c.text }}>Project budget: {typeof project.stated_budget === 'number' && Number.isFinite(project.stated_budget) ? `PHP ${project.stated_budget.toFixed(2)}` : 'unknown'}</Text> : null}
    <Text style={{ color: c.textSecondary }}>{reviewNote || 'Allocations are suggestions for each confirmed component, not market prices. Owned means no new purchase, not verified inventory assignment.'}</Text>
    {shared?.briefing?.reference_issue ? <View style={{ gap: 8 }}>
      <Text accessibilityRole="alert" style={{ color: c.error }}>Reference image unavailable ({shared.briefing.reference_issue.kind}) for {project.project_name}. Brief: {shared.briefing.brief_id}. Saved financial data remains available; previous image metadata is preserved.</Text>
      <Button title="Replace reference image" onPress={() => onReplaceReference?.()} disabled={!onReplaceReference} />
      <Button title="Continue manually" onPress={() => onReviewComponents?.()} disabled={!onReviewComponents} />
      <Button title="Retry image loading" onPress={() => onChanged?.()} disabled={!onChanged} />
    </View> : null}
    {shared && !activeReview?.confirmed ? <>
      <Text style={{ color: c.textSecondary }}>Review and confirm this project's current components before creating or updating allocations. Existing financial data can still be reloaded and edited.</Text>
      <Button title="Review changed project components" onPress={() => onReviewComponents?.()} disabled={!onReviewComponents} />
    </> : null}
    {shared?.warnings.filter(w => w.includes('unavailable') || w.includes('unreadable')).map(w => <Text key={w} accessibilityRole="alert" style={{ color: c.error }}>{w}</Text>)}
    {project.stated_skill_level === 'expert' ? <Text style={{ color: c.textSecondary }}>Expert uses the backend advanced skill bucket.</Text> : null}
    {controller.error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{controller.error}</Text> : null}
    {controller.message ? <Text accessibilityLiveRegion="polite" style={{ color: c.text }}>{controller.message}</Text> : null}
    {referenceLoading ? <Text style={{ color: c.textSecondary }}>Checking the saved reference and component confirmations. Existing financial records remain available.</Text> : null}
    {loading ? <Text style={{ color: c.text }}>Loading budget guidance…</Text> : !current ? <Button sentenceCase title="Save to my project" disabled={!!controller.error || controller.busy || shared === null || referenceLoading} onPress={prepareCreate} /> : <>
      <Text style={{ color: c.text }}>Plan total: {money(current.state.budget_total)}. Changes affect this guidance plan; the original project brief stays as entered.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {[['Total budget', current.state.budget_total], ['Actual spending', parts.reduce((n, [, s]) => n + s.spent, 0)], ['Remaining budget', current.state.budget_total - parts.reduce((n, [, s]) => n + s.spent, 0)], ['Unallocated reserve', current.state.contingency ?? 0]].map(([label, amount]) => <View key={label} style={{ flexGrow: 1, flexBasis: 130, padding: 16, borderRadius: 16, backgroundColor: c.card }}><Text style={{ color: c.textSecondary }}>{label}</Text><Text style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>PHP {(Number(amount) / 100).toFixed(2)}</Text></View>)}
      </View>
      <Text style={{ color: c.textSecondary }}>Budget utilization: {current.state.budget_total ? Math.round(parts.reduce((n, [, s]) => n + s.spent, 0) / current.state.budget_total * 100) : 0}%</Text>
      <View accessibilityRole="progressbar" accessibilityLabel="Budget utilization" style={{ height: 8, borderRadius: 8, backgroundColor: c.border }}><View style={{ height: 8, borderRadius: 8, backgroundColor: over.length ? c.error : c.primary, width: `${current.state.budget_total ? Math.min(100, parts.reduce((n, [, s]) => n + s.spent, 0) / current.state.budget_total * 100) : 0}%` }} /></View>
      <Collapsible title="AI budget assistant" initialExpanded>
      <Button sentenceCase title="Assess budget feasibility" disabled={assessing || controller.busy || controller.needsReload} onPress={() => {
        setAssessing(true); void controller.feasibility().then(value => { setAssessment(value ? { ...currentBudgetAssessment(current,activeReview,value), plan_id: current.plan.id,review_revision:reviewRevision } : null); refresh(); }).finally(() => setAssessing(false));
      }} />
      <Button sentenceCase title={planningConsent ? `Ask ${planningConsent.providerName} to explain budget risks` : 'Ask the AI to explain budget risks'} disabled={explaining || controller.busy || controller.needsReload} onPress={() => setAiConsent(true)} />
      {reasoning?.plan_id === current.plan.id && reasoning.version === current.version ? <View style={{ gap: 8 }}>
        {reasoning.status === 'available' ? <>
          <Text style={{ color: c.text }}>{planningConsent?.providerName ?? 'The AI service'} suggestions — review before making any change.</Text>
          {reasoning.reasons.slice(0, MAX_CARDS).map((text, i) => <Text key={`reason-${i}`} style={{ color: c.text }}>{text}</Text>)}
          {reasoning.alternatives.slice(0, MAX_CARDS).map((text, i) => <Text key={`alternative-${i}`} style={{ color: c.text }}>{text}</Text>)}
        </> : <Text style={{ color: c.textSecondary }}>AI explanation is unavailable ({reasoning.status.replace(/_/g, ' ')}). Budget calculations and manual editing remain available.</Text>}
      </View> : null}
      {assessment?.plan_id === current.plan.id && assessment.version === current.version && assessment.review_revision===reviewRevision ? <View style={{ gap: 8 }}>
        <Text style={{ color: c.text }}>Assessment: {assessment.analysis.assessment}. Method: budget calculations. No external AI service receives this assessment.</Text>
        <Text style={{ color: c.text }}>Estimated total: {assessment.analysis.estimated_total.max === null ? `incomplete; known lower bound ${money(assessment.analysis.estimated_total.min)}` : `${money(assessment.analysis.estimated_total.min)}–${money(assessment.analysis.estimated_total.max)}`}.</Text>
        {assessment.analysis.shortfall > 0 ? <Text style={{ color: c.text }}>Shortfall including reserve: {money(assessment.analysis.shortfall)}.</Text> : null}
        {assessment.analysis.risks.slice(0, MAX_CARDS).map(risk => <Text key={risk} style={{ color: c.textSecondary }}>{risk}</Text>)}
        <Text style={{ color: c.textSecondary }}>This assessment changes no saved values. Component ceilings are limits, not market price estimates.</Text>
      </View> : null}
      </Collapsible>
      <Collapsible title={`Component allocations (${parts.length})`} initialExpanded>
      {project.stated_budget != null && toCentavos(project.stated_budget) !== current.state.budget_total ? <Text style={{ color: c.textSecondary }}>The briefing budget differs from this confirmed plan. No total has been changed automatically.</Text> : null}
      {activeReview?.confirmed ? <Button sentenceCase title="Review component allocation update" disabled={controller.busy || controller.needsReload} onPress={() => {
        controller.propose({ path: `/${current.plan.id}/components`, body: { expected_version: current.version, components: planInput(project, activeReview).components }, title: 'Update allocations for confirmed components' }); refresh();
      }} /> : null}
      <Text style={{ color: c.textSecondary }}>Ceilings use the budget and confirmed owned slots at creation. Reload retrieves saved guidance.</Text>
      {parts.slice(0, showParts ? parts.length : MAX_CARDS).map(([id, value]) => <Collapsible key={id} title={`${value.label ?? id} · ceiling ${money(value.cap)}`}>
        <Text style={{ color: c.text }}>{value.label ?? id}: spending ceiling {money(value.cap)}</Text>
        <Text style={{color:c.textSecondary}}>Your plan allows up to {money(value.cap)} for this piece. {value.spent>0 ? 'Recorded spending is included below.' : 'No spending has been recorded for this piece.'} {value.estimate===null||!value.estimate ? 'A spending ceiling is not a market price. Compare supplier quotes before deciding whether to make or buy it.' : 'Compare the saved estimate with this limit before purchasing.'}</Text>
        <Text style={{ color: c.text }}>Estimated cost: {value.estimate ? `${money(value.estimate.min)}–${money(value.estimate.max)}` : 'Unknown (no estimate saved)'}. Confirmed price: {value.planned === null ? 'Unknown (no quote recorded)' : money(value.planned)}. Actual spending: {money(value.spent)}{value.status === 'over' ? ' — over ceiling' : ''}{value.accepted_overspend ? ' (overspend accepted)' : ''}</Text>
        <Text style={{ color: c.textSecondary }}>Remaining allocation: PHP {((value.cap - value.spent) / 100).toFixed(2)} · {value.bought ? 'Owned / acquired in budget record; inventory assignment requires review' : 'Missing / not marked acquired'}</Text>
        <TextInput accessibilityLabel={`Amount for ${value.label ?? id} in pesos`} placeholder="Amount for the action below, in pesos" placeholderTextColor={c.textSecondary} keyboardType="decimal-pad" value={inputs[id] ?? ''} onChangeText={text => setInputs(previous => ({ ...previous, [id]: text }))} style={{ color: c.text, borderWidth: 1, borderColor: c.border, padding: 8 }} />
        <Button sentenceCase title="Set actual spending total" disabled={controller.busy || controller.needsReload} onPress={() => prepareSpend(id, 'set_actual_total')} />
        {(current.state.expenses??[]).some(e=>!e.deleted&&e.slot_id===id)?<Text style={{color:c.textSecondary}}>To reduce itemized spending, edit or delete its expense records below.</Text>:null}
        <Button sentenceCase title="Add expense" disabled={controller.busy || controller.needsReload} onPress={() => prepareSpend(id, 'add_expense')} />
        <Button sentenceCase title="Set confirmed price" disabled={controller.busy || controller.needsReload} onPress={() => prepareSpend(id, 'set_confirmed_price')} />
        <Button sentenceCase title="Set spending ceiling" disabled={controller.busy || controller.needsReload} onPress={() => prepareSpend(id, 'set_ceiling')} />
      </Collapsible>)}
      {parts.length > MAX_CARDS ? <Button sentenceCase title={showParts ? 'Show fewer' : `See all (${parts.length})`} onPress={() => setShowParts(v => !v)} /> : null}
      </Collapsible>
      <Collapsible title="Project costs and expense history">
      {(current.state.expenses??[]).filter(e=>!e.deleted).map(expense=><View key={expense.id} style={{gap:8,padding:12,borderColor:c.border,borderWidth:1}}>
        <Text style={{color:c.text}}>{expense.label}: {money(expense.amount)}</Text>
        <TextInput accessibilityLabel={`Amount for ${expense.label}`} keyboardType="decimal-pad" value={inputs[expense.id]??toPesos(expense.amount).toFixed(2)} onChangeText={text=>setInputs(prev=>({...prev,[expense.id]:text}))} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:8}}/>
        <Button sentenceCase title="Review expense edit" disabled={controller.busy||controller.needsReload} onPress={()=>{try{const text=inputs[expense.id]??toPesos(expense.amount).toFixed(2);if(!/^\d+(?:\.\d{1,2})?$/.test(text))throw Error('Enter pesos with up to two decimals.');const amount=toCentavos(Number(text));if(!amount)throw Error('An expense must be above zero. Use delete to remove it.');controller.propose({path:`/${current.plan.id}/edit_expense`,body:{expected_version:current.version,expense_id:expense.id,amount},title:`Edit expense: ${expense.label}`});refresh();}catch(error){fail(error);}}}/>
        <Button sentenceCase title="Review expense deletion" variant="tertiary" disabled={controller.busy||controller.needsReload} onPress={()=>{controller.propose({path:`/${current.plan.id}/delete_expense`,body:{expected_version:current.version,expense_id:expense.id},title:`Delete expense: ${expense.label} (${money(expense.amount)}). Its previous values remain in history.`});refresh();}}/>
      </View>)}
      <TextInput accessibilityLabel="Project cost name" placeholder="Tool or shipping cost name" value={costName} onChangeText={setCostName} style={{ color: c.text, borderWidth: 1, borderColor: c.border, padding: 8 }} />
      {(['tool', 'shipping'] as const).map(type => <Button sentenceCase key={type} title={`Add ${type} cost`} disabled={controller.busy || controller.needsReload || !costName.trim()} onPress={() => {
        controller.propose({ path: `/${current.plan.id}/project_cost`, body: { expected_version: current.version, cost_id: `${type}-${Date.now()}`, label: costName.trim(), type }, title: `Add ${type}: ${costName.trim()}` }); refresh();
      }} />)}
      <Button sentenceCase title="Review expense history" variant="secondary" onPress={() => { void controller.history().then(rows => { setHistory(rows); refresh(); }); }} />
      {history.map(row => <Text key={row.version} style={{ color: c.text }}>Version {row.version} · {row.reason} · {row.created_at}</Text>)}
      </Collapsible>
      {over.length ? <>
        <Text style={{ color: c.text }}>Spending or planned cost is over a part ceiling. Choose how to handle it.</Text>
        <Button sentenceCase title="Show options" disabled={controller.busy} onPress={() => { void controller.proposal().then(result => { setProposal(result); refresh(); }); }} />
        {options.slice(0, showOptions ? options.length : MAX_CARDS).map(option => <View key={option.kind} style={{ padding: 12, gap: 8, borderWidth: 1, borderColor: c.border }}>
          <Text style={{ color: c.text }}>{labels[option.kind]}</Text>
          {option.impact ? <Text style={{color:c.textSecondary}}>{option.impact.explanation} Projected total: {option.impact.projected_total===null?'unknown':money(option.impact.projected_total)}. Remaining after actual expenses: {option.impact.remaining_after_actual===null?'unknown':`PHP ${(option.impact.remaining_after_actual/100).toFixed(2)}`}. Affected allocations: {option.impact.affected_components.map(id=>current.state.slots[id]?.label??id).join(', ')||'none / alternative not priced'}.</Text> : null}
          {option.kind === 'cheaper_material' ? <View style={{gap:8}}>
            <Text style={{ color: c.text }}>Compare a real alternative quote including materials, labor and shipping. Already-spent money stays recorded. Check suitability in component review before accepting.</Text>
            {over.filter(([,s])=>!s.bought&&s.planned!==null).map(([id,s])=><Button key={id} title={`${alternativeSlot===id?'Selected: ':''}${s.label??id}`} variant="secondary" onPress={()=>setAlternativeSlot(id)} />)}
            <TextInput accessibilityLabel="Alternative total quote in pesos" placeholder="Alternative total quote in pesos" value={alternativePrice} onChangeText={setAlternativePrice} keyboardType="decimal-pad" style={{color:c.text,borderWidth:1,borderColor:c.border,padding:8}} />
            <TextInput accessibilityLabel="Alternative quote source and date" placeholder="Quote description, source and date" value={alternativeSource} onChangeText={setAlternativeSource} maxLength={300} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:8}} />
            <Button title="Review cheaper quote" disabled={controller.busy||controller.needsReload} onPress={()=>{try{
              const selected=current.state.slots[alternativeSlot];
              if(!selected||selected.planned===null||!/^\d+(?:\.\d{1,2})?$/.test(alternativePrice)||!alternativeSource.trim())throw Error('Select an unpurchased part with a confirmed price and enter an alternative total, source and date.');
              const amount=toCentavos(Number(alternativePrice));
              if(amount>=selected.planned||amount<selected.spent)throw Error('The alternative must cost less than the confirmed price and include money already spent.');
              controller.propose({path:`/${current.plan.id}/cheaper_quote`,body:{expected_version:current.version,slot_id:alternativeSlot,amount,source:alternativeSource.trim()},title:`Review alternative: ${money(amount)}; saving ${money(selected.planned-amount)}`});refresh();
            }catch(e){fail(e);}}}/>
            {!over.some(([,s])=>!s.bought&&s.planned!==null)?<Text style={{color:c.textSecondary}}>No eligible part yet. Record a confirmed price before comparing quotes. Actual expenses cannot be undone by choosing a cheaper item.</Text>:null}
          </View> : <>
            {option.kind === 'raise_total' && option.total !== undefined ? <Text style={{ color: c.text }}>New total: {money(option.total)}. Additional: {money(option.additional ?? 0)}.</Text> : null}
            {option.kind === 'rebalance' && !option.possible ? <Text style={{ color: c.text }}>Rebalance is not possible with the available room.</Text> : null}
            {option.kind === 'accept_overspend' ? <TextInput accessibilityLabel="Over-budget part to accept" placeholder={over[0]?.[0]} value={slot} onChangeText={setSlot} style={{ color: c.text, borderWidth: 1, borderColor: c.border, padding: 8 }} /> : null}
            <Button sentenceCase title="Save to my project" disabled={controller.busy || (option.kind === 'rebalance' && !option.possible)} onPress={() => prepareOption(option)} />
          </>}
        </View>)}
        {options.length > MAX_CARDS ? <Button sentenceCase title={showOptions ? 'Show fewer' : `See all (${options.length})`} onPress={() => setShowOptions(v => !v)} /> : null}
      </> : null}
      {controller.error.includes('link') ? <Button sentenceCase title="Save to my project" onPress={() => { controller.propose({ path: 'local-link', body: {}, title: 'Save the local plan link' }); refresh(); }} /> : null}
    </>}
    <Button sentenceCase title="Reload guidance" disabled={controller.busy || loading} onPress={() => { setLoading(true); void controller.load().then(() => { setProposal(null); setLoading(false); refresh(); onChanged?.(); }); }} />
    <ConfirmationModal visible={!!controller.pending} title={controller.pending?.title ?? 'Budget guidance'} message={controller.pending?.path === '/' ? 'Create a plan using this project budget and the confirmed owned slots shown above? Nothing is saved until you confirm.' : `Apply this change to the saved guidance plan?${confirmationDetail} The server will recompute its state.`} confirmText="Save to my project" busy={controller.busy} onConfirm={() => { void confirm(); }} onCancel={() => { controller.cancel(); refresh(); }}>
      {controller.error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{controller.error}</Text> : null}
    </ConfirmationModal>
    <ConfirmationModal visible={provider === 'unknown' ? false : aiConsent} title={planningConsent?.title ?? ''} message={planningConsent?.message ?? ''} confirmText={planningConsent?.actionLabel ?? ''} cancelText="Decline" scrollable stackedActions onCancel={() => setAiConsent(false)} onConfirm={() => {
      if (provider === 'unknown') return;
      setAiConsent(false); setExplaining(true);
      const planId = current?.plan.id;
      void controller.explain(true).then(value => { setReasoning(value && planId ? { ...value, plan_id: planId } : null); refresh(); }).finally(() => setExplaining(false));
    }} />
  </View>;
}
