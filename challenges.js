// Fictional scenarios. Each step lists the evidence, options, correct index and feedback.
const exercises=[
 ['OpenShift',[
 ['HTTP 503 · The new API pod is restarting.','Check the previous container state|Scale up immediately|Inspect database indexes',0,'The last termination reason distinguishes a crash from a scheduling or routing issue.'],
 ['OOMKilled · Memory limit 512 MiB. The previous release is stable and rollback is approved.','Disable the memory limit|Simulate an approved rollback|Retry the same build',1,'Restore the known stable release, then check readiness and test a request.']]],
 ['Oracle SQL',[
 ['A forecasting query slowed down after a large data load.','Rebuild every index|Compare execution plans and row counts|Add more application pods',1,'Compare equivalent inputs first. Look for a difference between estimated and actual rows.'],
 ['A filter returns far more rows than estimated. The table statistics predate the load.','Remove the filter|Pin the old plan immediately|Test refreshed statistics in a sandbox',2,'Compare the resulting plan, elapsed time and output before proposing a change.']]],
 ['Linux',[
 ['The batch writer reports “No space left on device”.','Restart the writer|Retry the batch|Inspect filesystem usage with df -h and df -i',2,'Check the affected mount for both space and inode exhaustion.'],
 ['The log volume is full. A directory of old rotated logs accounts for most of the space.','Check retention rules and archive eligible files|Remove all logs|Increase the retry rate',0,'Preserve required logs, follow the approved cleanup process and verify that the writer can create files.']]]
];
const resolutions=['HTTP 200 · Pod ready. Monitor memory and restarts while investigating the regression.','Validation complete · The test plan changed and results match. Review the change with the database team.','Write test passed · Check rotation policies and disk alerts before the next batch.'];
const choices=document.querySelector('#choices'), report=document.querySelector('#feedback'), promptBox=document.querySelector('#question');
let scenario=0,step=0;
function startExercise(i,focus=false){
 scenario=i;step=0;report.textContent='';
 document.querySelectorAll('#scenarios button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 renderExercise(focus)
}
function renderExercise(focus){
 const task=exercises[scenario][1][step];
 document.querySelector('#phase').textContent=task?'Step '+(step+1)+' / 2':'Resolved';
 promptBox.textContent=task?task[0]:resolutions[scenario];
 choices.replaceChildren();
 if(task)task[1].split('|').forEach((label,k)=>{
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>{
   if(k!==task[2]){report.textContent='Try again. '+task[3];return}
   report.textContent='Correct. '+task[3];step++;renderExercise(true)
  };
  choices.append(b)
 });
 if(focus)promptBox.focus({preventScroll:true})
}
document.querySelectorAll('#scenarios button').forEach((b,i)=>b.onclick=()=>startExercise(i));
document.querySelector('#reset').onclick=()=>startExercise(scenario,true);
startExercise(0);
