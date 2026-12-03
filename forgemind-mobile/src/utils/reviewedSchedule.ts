import {scheduleTasks} from './dynamicPlanning';
import {taskRevision} from './taskRevision';
import type {Project,Task} from '../types/projects';
import type {ReferenceReview} from '../types/referenceExtraction';
export function approveSchedule(project:Project,review:ReferenceReview|null,tasks:Task[],expected:string,hours:number,buffer:number,now:string){
 if(taskRevision(project,review,tasks)!==expected)throw Error('Tasks changed. Review the schedule again.');
 const scoped=tasks.filter(t=>t.project_id===project.project_id&&!t.superseded_at);
 const schedule=scheduleTasks(scoped,now.slice(0,10),project.target_completion_date??null,hours,buffer);
 if(!project.target_completion_date||schedule.effort_hours===null)throw Error('A deadline and effort estimates for all remaining tasks are required.');
 return tasks.map(t=>t.project_id!==project.project_id||!t.generated||t.locked||t.status==='completed'||t.status==='skipped'||t.superseded_at||!schedule.task_dates[t.task_id]||t.due_date===schedule.task_dates[t.task_id]?t:
  {...t,due_date:schedule.task_dates[t.task_id],updated_at:now,history:[...(t.history??[]),{at:now,status:t.status,reason:`User approved schedule: ${hours} hours/week, ${buffer} buffer days.`}]});
}
