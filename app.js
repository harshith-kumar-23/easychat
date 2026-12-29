const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
let state,page='Home',course,slide=0,toast
const icons={
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3M12 15v2',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 arrow:'M4 12h16m-6-6 6 6-6 6',shield:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6z m-4 10 3 3 5-6',
 close:'M6 6l12 12m0-12L6 18',plus:'M4 12h16M12 4v16',
 Home:'M3 10l9-8 9 8v11h-7v-7h-4v7H3z',
 Courses:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 'Class chat':'M3 4h18v13H9l-6 5zM7 9h10M7 13h5',
 'Exams & events':'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
 Opportunities:'M2 7h20v14H2zM8 7V3h8v4M2 12q10 4 20 0M12 13v3',
 DailyMunch:'M14 2 4 14h7l-1 8 10-13h-7z'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icons[k]}"/></svg>`
const brand=`<div class="brand"><svg viewBox="0 0 40 40" fill="currentColor"><path d="M3 18C3-3 38-3 38 18c0 11-10 18-23 16L4 39l2-12Q3 23 3 18"/><g fill="white"><circle cx="12" cy="18" r="2.4"/><circle cx="20.5" cy="18" r="2.4"/><circle cx="29" cy="18" r="2.4"/></g></svg>EasyChat</div>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function fail(e){
 if(modal.open){$('.error').textContent=e.message;return}
 const o=$('output');o.textContent=e.message;o.hidden=false;clearTimeout(toast);toast=setTimeout(()=>o.hidden=true,4200)
}
async function api(url,data,headers={}){
 const r=await fetch('/'+url,data?{method:'POST',headers:{'X-Class':'1',...headers},body:data instanceof File?data:JSON.stringify(data)}:{})
 const obj=await r.json()
 if(r.status===401)location.reload()
 if(!r.ok)throw Error(obj.error)
 return obj
}
function pop(title,html){
 modal.innerHTML=`<div class="row"><h2>${title}</h2><button data-close aria-label="Close">${icon('close')}</button></div>${html}<div class="error" role="alert"></div>`
 modal.showModal()
}
const slides=[['Your class, in one place.','From lecture notes to your next internship, keep everything your class shares easy to find.'],['A little practice every day.','Solve advanced problems in DSA, system design, machine learning, and AI agents.'],['Find your next opportunity.','Share internships, job openings, and application deadlines with your class.']]
function caption(){
 $('.art h2').textContent=slides[slide][0];$('.art p').textContent=slides[slide][1]
 $('.dots').innerHTML=slides.map((s,i)=>`<button aria-label="${s[0]}" data-slide="${i}" class="${i===slide?'active':''}"><i></i></button>`).join('')
}
function login(){
 main.innerHTML=`<div class="login"><div class="panel"><section class="sign">${brand}<h1>Class sign-in</h1><p>Find course notes, catch up on class chat, and track exams and opportunities.</p>
 <form id="login"><label for="roll">Roll number</label><div class="field">${icon('user')}<input id="roll" name="roll" autocomplete="username" placeholder="Enter your roll number" required></div>
 <label for="password">Password</label><div class="field">${icon('lock')}<input type="password" id="password" name="password" autocomplete="current-password" placeholder="Enter your password" required><button type="button" data-eye aria-label="Show password">${icon('eye')}</button></div>
 ${state.needsCode?'<label for="code">Class code</label><input name="code" id="code" placeholder="Enter your private class code" autocomplete="off" required type="password">':''}
 <div class="row"><label class="check"><input type="checkbox" name="remember">Remember me</label><button class="link" type="button" data-help>Need help?</button></div>
 <button class="primary">Sign in ${icon('arrow')}</button></form>
 <div class="privacy">${icon('shield')} Access restricted to class members</div></section>
 <aside class="art"><img src="/friends.png" alt=""><h2></h2><p></p><div class="dots"></div></aside></div></div>`
 caption()
}
const pages=Object.keys(icons).slice(-6)
const kinds={Courses:['course'],'Class chat':['message'],'Exams & events':['exam','event'],Opportunities:['internship','job','other']}
const get=k=>state.posts.filter(p=>k.includes(p.kind))
const date=d=>new Date(d).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
const stamp=p=>Date.parse(p.due+'+05:30')
const upcoming=k=>get(k).filter(p=>stamp(p)>=Date.now()).sort((a,b)=>stamp(a)-stamp(b))
const go=(p,txt=p)=>`<button class="link" data-page="${p}">${txt} ${icon('arrow')}</button>`
function card(p){
 const c=p.kind==='course',note=p.kind==='note'
 return `<article>${p.due?`<div class="tag">${p.kind} · ${date(stamp(p))} IST</div>`:''}
 ${p.title?`<h3>${esc(p.title)}</h3>`:''}
 ${p.body?`<p>${esc(p.body)}</p>`:''}
 ${p.link?`<a class="button" target="_blank" rel="noopener noreferrer" href="${esc(p.link)}">Open link ↗</a>`:''}
 <div class="row"><small>${c?get(['note']).filter(n=>n.course===p.id).length+' files':p.author+' · '+date(p.created)+' IST'}</small>
 ${c?`<button class="link" data-course="${p.id}">View notes →</button>`:note?`<a href="/file/${p.id}" download>Download</a>`:''}
 ${p.author===state.author?`<button data-delete="${p.id}" aria-label="Remove" title="Remove">${icon('close')}</button>`:''}</div></article>`
}
const cards=(ps,empty)=>ps.map(card).join('')||`<p>${empty}</p>`
function render(){
 if(!state.author)return login()
 main.innerHTML=`<header><div class="wrap row">${brand}<div><small>${state.author}</small> <button data-logout>Sign out</button></div></div></header>
 <div class="wrap"><nav>${pages.map(p=>`<button class="${p===page?'active':''}" data-page="${p}">${icon(p)}${p}</button>`).join('')}</nav><section id="content"></section></div>`
 const content=$('#content')
 if(page==='Home'){
 const help=['Organize notes by course and share files with your class.','Ask a question or post an update for everyone.','Add exam dates, venues, and registration deadlines.','Find hackathons and internships for the 2029 batch.']
 content.innerHTML=`<div class="banner"><div><span class="eyebrow">CLASS WORKSPACE</span><h1>Your class, <em>in one place.</em></h1><p>Find notes by course, see what’s due next, and catch up with classmates without scrolling through old messages.</p>
 <button class="primary" data-page="Courses">${icon('Courses')} Browse notes</button> <button class="secondary" data-page="Class chat">${icon('Class chat')} Class chat</button></div><img src="/friends.png" alt=""></div>
 <div class="daily row"><div><h3>${icon('DailyMunch')} DailyMunch</h3><p>${state.choice===undefined?challengeFor(state.day).title:'You’ve finished today’s challenge.'}</p></div><button class="primary" data-page="DailyMunch">${state.choice===undefined?'Solve challenge':'Review answer'}</button></div>
 <div class="grid hub">${pages.slice(1,5).map((p,i)=>`<article><div class="row"><h3>${icon(p)} ${p}</h3><button class="link" data-page="${p}">Open</button></div><p>${help[i]}</p>${cards((i>1?upcoming:get)(kinds[p]).slice(0,2),'')}</article>`).join('')}</div>`
 }else if(page==='DailyMunch')content.innerHTML='<article>'+quiz()+'</article>'
 else if(course){
 content.innerHTML=`${go('Courses','All courses')}<div class="row"><h1>${esc(course.title)}</h1><button class="primary" data-upload>${icon('plus')} Upload notes</button></div><div class="list">${cards(get(['note']).filter(n=>n.course===course.id),'No notes yet. Upload the first file.')}</div>`
 }else if(page==='Opportunities'){opportunities(content).catch(fail)
 }else if(page==='Class chat'){
 content.innerHTML=`<h1>Class chat</h1><div class="list" id="messages">${messages()}</div><form id="chat" class="chat"><input name="body" aria-label="Message" placeholder="Message your class…" maxlength="2000" required><button class="primary">Send</button></form>`
 }else{
 const k=kinds[page],c=page==='Courses',past=get(k).filter(p=>stamp(p)<Date.now())
 content.innerHTML=`<div class="row"><h1>${page}</h1><button class="primary" data-add>${icon('plus')} Add ${c?'course':page==='Opportunities'?'opportunity':'exam or event'}</button></div><div class="grid">${cards(c?get(k):upcoming(k),c?'Add your first course to start sharing notes.':'No upcoming dates yet.')}</div>${past.length?'<details><summary>Past dates</summary>'+past.map(card).join('')+'</details>':''}`
 }
}
function messages(){return cards(get(['message']).reverse(),'Start the class conversation.')}

// Each row contains a topic, title, problem, correct answer, three distractors, hint, derivation and extension.
const challenges=[
['DSA','Count the shortest walks','A directed graph has edges s→a (1), s→b (1), b→a (0), a→t (1), b→t (1). Dijkstra settles a before b. Equal distances add counts but never requeue a vertex. What count reaches t, and what is the true count?','2 computed, 3 actual','3 computed, 3 actual','2 computed, 2 actual','3 computed, 4 actual','Trace the count at a after its outgoing edge has already been processed.','Settling a sends one path to t. Settling b adds a second path to a and a direct path to t. The new count at a never reaches t. Sorting the tight edges topologically would process b before a.','What happens to the number of shortest walks if you add a→b with weight zero?'],
['System design','Replicas under partition','Nine replicas split into groups of five and four. A write completes on W distinct replicas. A read waits for R distinct replies and picks the greatest version. Require every read quorum to intersect every write quorum and every two write quorums to intersect. Both operations must work on the five-node side. Which pair works?','R = 5, W = 5','R = 4, W = 5','R = 5, W = 4','R = 3, W = 6','Find the largest possible disjoint pair of sets.','Intersection requires R + W > 9 and 2W > 9. Availability caps each at 5, forcing both to equal 5. Intersection alone does not resolve concurrent writes.','Construct a stale read for R = 4 and W = 5. Which replicas reply?'],
['AI / ML','Correct a shifted prior','A calibrated classifier trained with 20% positives outputs 0.8 for one sample. In production only 2% are positive. Assume both class-conditional feature distributions are unchanged. Missing a positive costs 4, a false alarm costs 1. What should you do?','Predict positive at probability 16/65','Predict negative at probability 0.08','Predict negative at probability 16/65','Predict positive at probability 0.8','Convert posterior odds into a likelihood ratio before changing the prior.','Training odds are 4 and prior odds are 1/4, so the likelihood ratio is 16. New odds are 16/49, giving p = 16/65. A positive costs 49/65 in expectation versus 64/65 for a negative.','At what production prevalence would the optimal decision flip?'],
['AI agents','Retries with a hidden failure mode','A planner chooses a bad plan with probability 0.3. Bad plans always fail. On a good plan each execution independently succeeds with probability 0.8. After two failures, you have one execution left. Replanning draws an independent plan at no extra cost. Which choice maximizes success?','Replan, 56% versus about 6.8%','Retry, 80% versus 56%','Replan, 80% versus 32%','Either, both give 56%','Condition on both failures before estimating whether the current plan is good.','Good plans contribute 0.7 × 0.2² = 0.028 to the failure evidence. Bad plans contribute 0.3. Retrying gives 0.8 × 0.028 / 0.328 ≈ 0.068. A fresh plan gives 0.7 × 0.8 = 0.56.','If success is worth 100 units, what is the maximum rational replanning cost?'],
['DSA','Recover the LIS count','For the sequence [1, 3, 2, 4, 4, 5], count longest strictly increasing subsequences by index. A Fenwick tree stores pairs (length, count). Which query and tie handling produce the right result?','Query ranks < x, sum counts on equal best lengths, (4, 4)','Query ranks ≤ x, sum counts, (5, 2)','Query ranks < x, keep one count on ties, (4, 2)','Query ranks ≤ x, keep one count on ties, (4, 4)','Equal values must never extend each other, but both occurrences can finish distinct paths.','Choose 3 or 2, then either occurrence of 4, then 5. That gives 2 × 2 possibilities. Query below the current rank and merge equal maxima by addition. An empty predecessor query creates one singleton.','Design a merge rule that also reconstructs one witness without storing every subsequence.'],
['System design','Tail latency with shared outages','A request needs all 20 shards before a deadline. A shared network stall breaks every shard on 1% of requests. Otherwise each shard independently misses the deadline with probability 0.005. You add one independent duplicate per shard within the same network. What is the new request miss probability?','1 − 0.99 × (1 − 0.005²)²⁰','(1 − 0.99 × 0.995²⁰)²','1 − (1 − 0.015²)²⁰','0.01 + 0.99 × 0.005⁴⁰','Condition on the shared stall once, outside the shard product.','Given no stall, a shard misses only when both copies miss. All 20 succeed with probability (1 − 0.005²)²⁰. Multiply by 0.99 and complement. The shared failure leaves a 1% floor.','How would the expression change if the two entire request trees used independent networks?'],
['AI / ML','Attention memory budget','A decoder has 32 layers, 32 query heads, 8 key/value heads and head dimension 128. K and V use 2 bytes per element. Four sequences each hold 8,192 cached tokens. Ignoring overhead, how much cache is used and how many more tokens per sequence fit in a 6 GiB budget?','4 GiB and 4,096 more','4 GiB and 8,192 more','16 GiB and none','2 GiB and 16,384 more','The cache stores both K and V, indexed by KV heads rather than query heads.','One token uses 32 × 2 × 8 × 128 × 2 = 131,072 bytes. Four times 8,192 tokens use 4 GiB. The remaining 2 GiB hold 16,384 tokens across the batch.','How much would sharing a common 2,048-token prefix across all four sequences save?'],
['AI agents','Stop or call another tool?','An agent can answer now with probability 0.74 of being correct. A verifier costs 8 points and returns a strong signal 60% of the time. After a strong signal the best answer is 95% reliable, after a weak one it is 55% reliable. Correct earns 100, wrong loses 60, abstaining earns 30. What policy maximizes expected net points?','Verify, answer on strong, abstain on weak for 59.2','Answer now for 58.4','Verify and always answer for 58.4','Always abstain for 30','Choose the best action separately in each signal branch, then subtract the tool cost.','Answering now earns 160 × 0.74 − 60 = 58.4. Strong gives 92, weak gives 28, so replace the weak answer with 30. The net is 0.6 × 92 + 0.4 × 30 − 8 = 59.2.','Find the tool price at which immediate answering becomes equally good.'],
['DSA','Negative weights break the window','Find the shortest nonempty subarray with sum ≥ 3 in [2, −1, 2, 1, −4, 3]. Use prefix sums P and a deque of candidate prefix indices. Which update rule after checking feasible fronts is correct and why?','Remove backs with P[back] ≥ P[i]. A later, smaller prefix dominates.','Remove backs with P[back] ≤ P[i]. A larger prefix gives a larger difference.','Keep only the global minimum prefix. It always gives the shortest window.','Remove a feasible front only when the next prefix is negative.','Compare two possible starting indices for the same future endpoint.','If j < i and P[j] ≥ P[i], every future window starting at i has at least the sum and strictly shorter length. Pop feasible fronts because later endpoints only lengthen them. The final 3 yields length one.','Prove that each index can be removed at most once even though there are two inner loops.'],
['System design','Recover a growing backlog','A queue receives 900 tasks/s. For 120 seconds workers complete 600 tasks/s. Then capacity rises to 1,200 attempts/s. Exactly 20% of all attempts fail and immediately rejoin the queue. Starting empty, how long after recovery until the backlog clears at these fluid rates?','600 seconds','120 seconds','150 seconds','300 seconds','Only successful attempts permanently remove work.','The incident builds 120 × 300 = 36,000 tasks. Recovery completes 1,200 × 0.8 = 960 tasks/s, leaving 60 tasks/s for backlog. Clearing takes 36,000 / 60 = 600 seconds.','What failure rate makes recovery impossible at the current capacity?'],
['AI / ML','Accumulation with padding','Two microbatches contain 8 and 24 valid tokens. Each reports the mean gradient over its valid tokens, respectively (2, −1) and (−2, 3). The target is mean token loss over both. Clip the final gradient to Euclidean norm 1. What reaches the optimizer?','(−1, 2) / √5','(0, 1)','(−1, 2)','(0, 1) / √2','Weight means by valid token count before applying the nonlinear clipping operation.','The token weights are 1/4 and 3/4. Their weighted gradient is (−1, 2), whose norm is √5. Equal averaging would silently overweight the shorter microbatch.','How would you scale each loss if a distributed reducer averages gradients across two workers?'],
['AI agents','Plan a retrieval budget','A question needs evidence X and Y. Independent tool A finds X with probability 0.9 for cost 2. B finds Y with probability 0.8 for cost 2. C finds both or neither with probability 0.65 of both for cost 3. Each tool can run once. Budget is 5. Which policy maximizes success and then minimizes expected cost?','Run B, then A on success or C on failure','Run A, then B on success or C on failure','Run C first, then A if C fails','Run A and B concurrently','After one specialized tool fails, check whether C still fits.','After B succeeds, A gives 0.9 versus 0.65 for C. If B fails only C can recover. Success is 0.8 × 0.9 + 0.2 × 0.65 = 0.85. Starting with A gives 0.72 + 0.1 × 0.65 = 0.785. Starting with C leaves too little to recover both pieces.','What changes if C costs 4?'],
['DSA','Find the second spanning tree','An undirected graph has AB = 1, BC = 2, CD = 2, AC = 2, BD = 4, AD = 6. Starting from tree AB, BC, CD, what is the smallest strictly greater spanning-tree weight?','6 by adding AC and removing AB','5 by adding AC and removing BC','7 by adding BD and removing BC','8 by adding AD and removing CD','An equal-weight exchange can conceal a strictly heavier exchange on the same cycle.','The original weight is 5. AC creates cycle A–B–C–A. Removing BC keeps 5, but removing AB yields 6. All weights are integers, so no weight lies between 5 and 6.','Why can storing just the largest edge on each tree path miss the strict second best?'],
['System design','A worker wakes after its lease','Worker A gets lease token 41 and pauses. Worker B gets 42 after expiry and commits a write. A resumes with a delayed write. The database is separate from the lease service. Which rule prevents this stale overwrite even if A paused after its last lease check?','Atomically compare the token at the database and reject values below the largest accepted token for that resource','Recheck the lease immediately before sending the database request','Give every write a unique retry identifier','Extend the lease beyond the observed 99th percentile pause','Identify the last component that can still reject an already transmitted write.','The database records 42 with B’s write. The delayed 41 fails the same atomic comparison. A check in A cannot cover a later pause. Distinct request IDs prevent duplicate retries but do not order separate writers.','If one lease allows several writes, what extra ordering field handles reordering within that lease?'],
['AI / ML','Why does the embedding collapse?','Four unit vectors all equal u. For each anchor one other vector is positive and two are negatives. The loss is negative log softmax of the positive dot product among the three, with temperature τ > 0. What are the per-anchor loss and total embedding gradient at exact collapse?','ln 3 and zero','0 and zero','ln 3 and a nonzero repulsive gradient','ln 2 and zero','Compute the coefficients of the three candidates and remember the vectors are normalized.','All logits tie, so the positive probability is 1/3. The anchor sees coefficients −2/3, 1/3, 1/3 on identical vectors. Candidate gradients are parallel to u and normalization projects them away. A stationary point need not be a minimum.','For two disjoint positive pairs, construct a configuration with smaller loss using only u and −u.'],
['AI agents','Recover an uncertain side effect','An agent submits a reservation. The service commits, but the reply is lost and the agent crashes. The service supports durable idempotency keys for 24 hours. Recovery happens within an hour. How can the agent retry without duplicating the booking or merging two intentional identical bookings?','Persist a unique intent ID and payload before calling, then replay the same key for that intent','Hash the reservation fields and reuse that hash for every matching booking','Generate a fresh ID on each recovery attempt','Write a completed flag locally after the service replies','Distinguish one user intention from two requests that happen to have identical fields.','A durable per-intent ID survives the crash and lets the service replay the committed result. A payload hash conflates intentional repeats. A completion flag written after the reply leaves the crash window open.','What reconciliation step would you require after the service forgets the key?'],
['DSA','Queries over a changing graph','An offline stream contains Q edge insertions, deletions and connectivity queries on N vertices. Each active interval is stored in O(log Q) segment-tree nodes. DFS applies unions and rolls them back on exit. With union by size and no path compression, what worst-case upper bound follows, excluding initialization?','O(Q log Q log N)','O(Q log N) because each interval is applied once','O(Q log Q) because every find is constant time','O(Q α(N)) using ordinary path compression without logging changes','Bound tree depth using component-size doubling, then count the copies of each interval.','A node’s depth increases only when its component at least doubles, so finds cost O(log N). There are O(Q log Q) union attempts. Each successful union changes a constant number of fields, so undo takes constant time.','Why can unlogged path compression corrupt a sibling subtree after rollback?'],
['System design','A consistent snapshot that lies','Two doctors A and B are on call. Each transaction reads both rows and sets its own row off only if the other is on. Under snapshot isolation only overlapping writes conflict. Both start together. Which change prevents ending with neither doctor on call?','Have both transactions update the same guard row and retry conflicts from a fresh snapshot','Put each doctor on a different database shard','Add a uniqueness constraint on doctor ID','Retry only transactions that lose a write conflict on their own doctor row','Look for a shared write that forces one transaction to restart.','The original writes target disjoint rows, so both can commit after seeing the other doctor on. The guard creates a write conflict. The restarted transaction observes one doctor off and keeps the other on.','Draw the two read–write dependencies forming a cycle in the original execution.'],
['AI / ML','Rank versus calibration','A classifier assigns scores 0.9, 0.8, 0.7, 0.6 to labels 1, 0, 1, 0 respectively. Replace each score p with p². What happens to ROC AUC and mean Brier score?','AUC remains 0.75 and Brier improves','AUC rises to 1 and Brier improves','AUC remains 0.75 and Brier worsens','AUC drops to 0.5 and Brier improves','Count correctly ordered positive–negative pairs, then compute squared errors separately.','Three of four pairs are correctly ranked. Squaring is strictly increasing on these scores. The original mean squared error is 1.10 / 4 = 0.275. The new sum is 0.0361 + 0.4096 + 0.2601 + 0.1296 = 0.8354, giving 0.20885.','Construct a different set of labels where the same transformation worsens Brier without changing AUC.'],
['AI agents','Off-policy tool evaluation','In 100 logged decisions a behavior policy chose search with probability 0.2 and direct answer with probability 0.8 in every context. Search earned 15 total reward across 25 calls. Direct earned 45 across 75. A new policy chooses search with probability 0.6. What are the ordinary and self-normalized importance estimates?','0.675 and 0.60','0.60 and 0.675','0.60 and 0.60','0.675 and 0.75','The ordinary estimator divides by sample count. The normalized one divides by total realized weight.','Weights are 0.6/0.2 = 3 and 0.4/0.8 = 0.5. Weighted reward is 45 + 22.5 = 67.5. Divide by 100 or by 25 × 3 + 75 × 0.5 = 112.5.','What breaks if the behavior policy never searches in a context where the new policy does?']
]
function challengeFor(day){
 const n=Date.parse(day)/86400000
 const [topic,title,question,...parts]=challenges[n%challenges.length]
 const options=parts.slice(0,4)
 let seed=Math.imul(n,2654435761) >>> 0
 for(let i=3;i>0;i--){
   seed=(1664525*seed+1013904223)>>>0
   const j=Math.floor(seed/4294967296*(i+1))
   ;[options[i],options[j]]=[options[j],options[i]]
 }
 return {topic,title,question,options,right:options.indexOf(parts[0]),hint:parts[4],why:parts[5],extra:parts[6]}
}
function quiz(){
 const {topic,title,question,options,right,hint,why,extra}=challengeFor(state.day)
 const ans=state.choice,done=ans!==undefined
 return `<section class="challenge"><div class="row"><span class="tag">${topic} · Advanced</span><small>${state.day} IST</small></div>
 <h3>${title}</h3><p>${esc(question)}</p>
 ${done?'':'<details><summary>Show a hint</summary><p>'+esc(hint)+'</p></details>'}
 ${options.map((v,i)=>`<button class="choice ${!done?'':i===right?'correct':i===ans?'wrong':''}" data-answer="${i}" ${done?'disabled':''}><b>${'ABCD'[i]}</b><span>${esc(v)}${done&&i===ans?' · Your choice':''}</span></button>`).join('')}
 ${done?`<div class="solution"><strong>${ans===right?'Correct!':'Correct answer · '+'ABCD'[right]}</strong><p>${esc(why)}</p><strong>Take it further</strong><p>${esc(extra)}</p></div>`:'<small>Choose once to reveal the worked solution.</small>'}</section>`
}

async function refresh(prompt=false){
 state=await api('state')
 render()
 if(prompt&&state.author&&state.choice===undefined)pop('DailyMunch',quiz())
}
document.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 try{
 if('close'in d)modal.close()
 if('eye'in d){const p=$('#password');p.type=p.type==='password'?'text':'password';b.setAttribute('aria-label',p.type==='password'?'Show password':'Hide password')}
 if('help'in d)pop('Sign-in help','<p>Use your full college roll number in uppercase. Ask your class representative for your sign-in details if you’re having trouble.</p>')
 if(d.slide){slide=Number(d.slide);caption()}
 if('logout'in d){await api('logout',{});location.reload()}
 if(d.page||d.course){
   page=d.page||'Courses';course=state.posts.find(p=>p.id===Number(d.course))
   await refresh();window.scrollTo(0,0)
   if(page==='Class chat')window.scrollTo(0,document.body.scrollHeight)
 }
 if('add'in d){
 const k=kinds[page]
 pop(page==='Courses'?'New course':'New listing',`<form id="post">${k.length===1?'<input type="hidden" name="kind" value="course">':'<label>Type<select name="kind">'+k.map(v=>'<option value="'+v+'">'+v[0].toUpperCase()+v.slice(1)+'</option>').join('')+'</select></label>'}
 <label>${k.length===1?'Course name':'Title'}<input required name="title" maxlength="100"></label>
 ${k.length===1?'':'<label>Date or deadline (IST)<input type="datetime-local" required name="due"></label><label>Details<textarea name="body" placeholder="Venue, syllabus or eligibility…" maxlength="2000"></textarea></label><label>Application or info link<input type="url" name="link" placeholder="https://"></label>'}
 <button class="primary">Share with class</button></form>`)
 }
 if('upload'in d)pop('Upload notes','<form id="upload"><label>Select file<input type="file" name="file" required></label><small>PDF, Word, Excel, PowerPoint, TXT, JPEG or PNG · 15 MB max</small><button class="primary">Upload</button></form>')
 if(d.delete&&confirm('Remove this item from the class?')){await api('delete',{id:Number(d.delete)});await refresh()}
 if(d.answer){
 await api('answer',{day:state.day,choice:Number(d.answer)})
 await refresh()
 if(modal.open){
   pop('DailyMunch',quiz())
   modal.querySelector('.solution')?.scrollIntoView({block:'nearest'})
 }else $('.solution')?.scrollIntoView({block:'nearest'})
 }
 }catch(err){fail(err)}
}
document.onsubmit=async e=>{
 e.preventDefault()
 const form=e.target,data=Object.fromEntries(new FormData(form)),id=form.id
 e.submitter.disabled=true
 try{
 if(id==='login'&&data.code)data.code=data.code.trim()
 if(id==='upload'){
 if(data.file.size>15728640)throw Error('Choose a file under 15 MB.')
 await api(id,data.file,{'X-Course':course.id,'X-Name':encodeURIComponent(data.file.name)})
 }else if(id==='chat')await api('post',{kind:'message',...data})
 else await api(id,data)
 modal.close()
 await refresh(id==='login')
 if(id==='chat'){window.scrollTo(0,document.body.scrollHeight);$('.chat input').focus()}
 }catch(err){fail(err)}finally{e.submitter.disabled=false}
}
setInterval(async()=>{
 if(!state?.author||document.hidden||modal.open||(!["Home","Class chat"].includes(page)&&state.day===new Date(Date.now()+19800000).toISOString().slice(0,10)))return
 try{
 const fresh=await api('state')
 if(!fresh.author)return location.reload()
 const changed=fresh.day!==state.day
 state=fresh
 if(changed)await refresh(true)
 else if($('#messages')){
 const bottom=innerHeight+scrollY>=document.body.scrollHeight-80
 $('#messages').innerHTML=messages()
 if(bottom)window.scrollTo(0,document.body.scrollHeight)
 }else if(page==='Home')render()
 }catch{}
},20000)
refresh(true).catch(fail)



async function opportunities(content){
 const k=kinds.Opportunities,shared=upcoming(k),past=get(k).filter(p=>stamp(p)<Date.now())
 content.innerHTML=`<div class="row"><h1>Opportunities</h1><button class="primary" data-add>+ Share with class</button></div>
 <p class="intro">Explore hackathons and internships worldwide for the 2029 batch. Check the organizer’s location, degree and work eligibility rules before applying.</p>
 <details class="shared" ${shared.length?'open':''}><summary>Shared by classmates (${shared.length})</summary><div class="grid">${cards(shared,'No class listings yet.')}</div>${past.length?'<details><summary>Past dates</summary>'+past.map(card).join('')+'</details>':''}</details>
 <section id="discover"><p role="status">Checking opportunity feeds…</p></section>`
 const panel=$('#discover')
 let feed
 try{feed=await api('discover');if(!feed.items)throw Error()}catch{
 panel.innerHTML='<p>Couldn’t load listings. <button class="link" data-page="Opportunities">Try again</button></p>';return
 }
 if(!panel.isConnected)return
 const key='easychat.saved.'+state.author
 let saved=new Set()
 try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 let limit=12
 const select=(id,options)=>`<select aria-label="${options[0]}" id="${id}">${options.map((x,i)=>`<option value="${i?x:''}">${x}</option>`).join('')}</select>`
 panel.innerHTML=`<div class="filters"><input id="query" type="search" aria-label="Search opportunities" placeholder="Search skills, company or location">
 ${select('kind',['All types','Hackathon','Internship'])}${select('batch',['All eligibility','2029 listed','All years','Check eligibility'])}${select('pay',['All stipends','Paid','Unpaid','Not disclosed'])}
 </div><div class="row"><label class="check"><input type="checkbox" id="saved">Saved on this device</label><label class="check"><input type="checkbox" id="urgent">Closing in 48 hours</label>
 <small>Checked ${date(feed.at)} IST · Updates on visits every 6 hours</small></div>
 ${feed.missing.length?`<p>Some feeds could not refresh (${esc(feed.missing.join(', '))}). Cached results may be up to 48 hours old.</p>`:''}
 <div class="row results"><h3 id="total" aria-live="polite"></h3>${select('sort',['Best batch match','Deadline first'])}</div>
 <div class="grid listings"></div><button class="link" id="more">Show more</button>`
 function draw(){
 const q=$('#query').value.toLowerCase().trim(),now=Date.now()
 const rank=x=>$('#sort').value?0:({'2029 listed':0,'All years':1,'Check eligibility':2})[x.eligibility]
 const rows=feed.items.filter(x=>(!x.end||x.end>now)&&(!$('#urgent').checked||(x.end&&x.end-now<=172800000))&&
 (!$('#saved').checked||saved.has(x.url))&&(!$('#kind').value||$('#kind').value===x.type)&&
 (!$('#batch').value||$('#batch').value===x.eligibility)&&(!$('#pay').value||$('#pay').value===x.pay)&&
 [x.org,x.place,x.title,x.source,x.skills].join(' ').toLowerCase().includes(q))
 .sort((a,b)=>rank(a)-rank(b)||(a.end||Infinity)-(b.end||Infinity))
 $('#total').textContent=rows.length+' opportunities'
 $('.listings').innerHTML=rows.slice(0,limit).map(x=>{
 const deadline=x.source==='Devpost'?new Date(x.end).toLocaleDateString('en-IN',{timeZone:'UTC',dateStyle:'medium'}):x.end?date(x.end)+' IST':'See listing'
 return `<article><div class="row"><span class="tag">${esc(x.type)}${x.pay?' · '+esc(x.pay):''}</span><button class="link" data-save="${esc(x.url)}" aria-pressed="${saved.has(x.url)}">${saved.has(x.url)?'★ Saved':'☆ Save'}</button></div>
 <h3>${esc(x.title)}</h3><p>${esc(x.org)} · ${esc(x.place)}</p>
 <strong class="${x.eligibility==='Check eligibility'?'verify':'match'}">${esc(x.eligibility)}</strong>
 <p class="${x.end&&x.end-now<=172800000?'soon':''}">${x.source==='Devpost'?'Submit by':'Apply by'} ${deadline}</p>
 <small>${esc(x.note)}</small><a class="button" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">View on ${esc(x.source)} ↗</a></article>`
 }).join('')||'<p>No matching results. Try another filter or check back later.</p>'
 $('#more').hidden=rows.length<=limit
 }
 panel.oninput=()=>{limit=12;draw()}
 panel.onclick=e=>{
 const url=e.target.dataset.save
 if(url){
 if(saved.has(url))saved.delete(url);else saved.add(url)
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{fail(Error('Device storage unavailable.'))}
 draw()
 }else if(e.target.id==='more'){limit+=12;draw()}
 }
 draw()
}
