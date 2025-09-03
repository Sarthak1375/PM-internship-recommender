// Cities, fields, roles, orgs, emojis
const cities = ["Mumbai","Delhi","Bangalore","Chennai","Kolkata","Hyderabad","Pune","Ahmedabad","Jaipur","Lucknow"];
const fields = ["Education","Health","Agriculture","AI","Marketing","Environment","Legal","Tourism","Energy","Community","Art","Tech"];
const roles = ["Intern","Assistant","Coordinator","Volunteer","Researcher","Analyst","Content Creator","Field Officer","Developer"];
const orgs = ["NGO Alpha","Tech Innovate","EduStart","Green India","SolarTech","RuralCare","Startup Hub","Health4All","Kala Sangam","Travel India"];
const emojis = ["🎒","🗂️","✍️","🌾","📣","🩺","🌱","🤖","💻","📊","🎨","🏖️","🔆","🏘️","⚖️"];

// Generate 10,000 opportunities
const internships = [];
for(let i=1;i<=10000;i++){
  const city=cities[Math.floor(Math.random()*cities.length)];
  const field=fields[Math.floor(Math.random()*fields.length)];
  const role=roles[Math.floor(Math.random()*roles.length)];
  const org=orgs[Math.floor(Math.random()*orgs.length)];
  const emoji=emojis[Math.floor(Math.random()*emojis.length)];
  internships.push({
    id:`I${i.toString().padStart(5,'0')}`,
    title:`${role} - ${field}`,
    org:org,
    location:city,
    tags:[field,role],
    emoji:emoji,
    brief:`Join ${org} as a ${role} in ${field} at ${city}.`
  });
}

// DOM Elements
const educationInput=document.getElementById("education");
const skillsInput=document.getElementById("skills");
const interestsInput=document.getElementById("interests");
const locationInput=document.getElementById("location");
const btnRecommend=document.getElementById("btn-recommend");
const resultsContainer=document.getElementById("results");
const paginationContainer=document.getElementById("pagination");

// Recommendation functions
function textToKeywords(text){
  return text.toLowerCase().split(/[,;|\s]+/).map(s=>s.trim()).filter(Boolean);
}
function computeScore(candidateKeys,internship,education,locationPref){
  let score=0;
  const internKeys=internship.tags.map(t=>t.toLowerCase());
  candidateKeys.forEach(k=>{
    if(internKeys.includes(k)) score+=3;
    else{
      for(let ik of internKeys){
        if(ik.includes(k) || k.includes(ik)) score+=1;
      }
    }
  });
  if(education){
    const ed=education.toLowerCase();
    if(ed.includes("ba")||ed.includes("bsc")||ed.includes("ug")) score+=1;
  }
  if(locationPref){
    const loc=locationPref.toLowerCase();
    if(internship.location.toLowerCase().includes(loc)) score+=4;
    else if(internship.location.toLowerCase().includes("remote") && loc==="remote") score+=4;
  }
  return score;
}

// Pagination variables
let currentPage = 1;
const perPage = 20;
let filteredResults = [];

btnRecommend.addEventListener("click", ()=>{
  const candidateKeys=[...textToKeywords(skillsInput.value), ...textToKeywords(interestsInput.value)];
  if(candidateKeys.length===0){ alert("Please enter your skills or interests."); return; }

  const scored = internships.map(i=>({...i, score: computeScore(candidateKeys,i,educationInput.value,locationInput.value)}));
  scored.sort((a,b)=>b.score-a.score);
  filteredResults = scored.filter(s=>s.score>0).slice(0,1000); // show top 1000 for performance
  currentPage = 1;
  renderResults();
  renderPagination();
});

function renderResults(){
  resultsContainer.innerHTML="";
  const start=(currentPage-1)*perPage;
  const end=start+perPage;
  const pageItems = filteredResults.slice(start,end);

  if(pageItems.length===0){
    resultsContainer.innerHTML="<p class='no-results'>No suggestions yet. Fill the form and press 'Get Suggestions'.</p>";
    return;
  }

  pageItems.forEach((r,i)=>{
    const card=document.createElement("div");
    card.className="card";
    card.style.animationDelay=`${i*50}ms`;
    card.innerHTML=`
      <div class="flex">
        <div class="emoji" style="font-size:2rem;">${r.emoji}</div>
        <div class="info">
          <h3>${r.title}</h3>
          <p class="org-loc">${r.org} • ${r.location}</p>
          <p class="brief">${r.brief}</p>
          <div class="tags">${r.tags.map(tag=>`<span>${tag}</span>`).join('')}</div>
          <div class="buttons" style="margin-top:5px;">
            <button>Apply</button>
            <button>More</button>
          </div>
        </div>
      </div>
    `;
    resultsContainer.appendChild(card);
  });
}

function renderPagination(){
  paginationContainer.innerHTML="";
  const totalPages = Math.ceil(filteredResults.length/perPage);
  if(totalPages <=1) return;
  for(let i=1;i<=totalPages;i++){
    const btn = document.createElement("button");
    btn.textContent=i;
    if(i===currentPage) btn.classList.add("active");
    btn.addEventListener("click", ()=>{
      currentPage=i;
      renderResults();
      renderPagination();
    });
    paginationContainer.appendChild(btn);
  }
}
