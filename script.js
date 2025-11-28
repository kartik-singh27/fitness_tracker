let history = JSON.parse(localStorage.getItem("history")) || [];
const MET = { running:10, cycling:8, pushups:6, squats:6, yoga:3 };
const dailyGoals = { calories:500, sleep:8, water:2000 };

document.getElementById("analyzeBtn").addEventListener("click",()=>{
  const date=document.getElementById("date").value;
  const weight=Number(document.getElementById("weight").value);
  const height=Number(document.getElementById("height").value);
  const workoutType=document.getElementById("workoutType").value;
  const duration=Number(document.getElementById("duration").value);
  const sleep=Number(document.getElementById("sleep").value);
  const water=Number(document.getElementById("water").value);

  if(!date||!weight||!height||!duration){ alert("Enter date, height, weight, duration!"); return; }

  const calories=Math.round(MET[workoutType]*weight*(duration/60));
  const bmi=(weight/(height*height)).toFixed(1);

  let plan="";
  if(calories<100) plan="Low activity today, add 30 min walking.";
  else if(calories<300) plan="Good job! Keep consistency.";
  else plan="Excellent! Maintain intensity tomorrow.";

  document.getElementById("caloriesBurned").innerText=calories+" kcal";
  document.getElementById("bmi").innerText=bmi;
  document.getElementById("coachPlan").innerText=plan;
  document.getElementById("sleepStats").innerText=sleep+" hrs";
  document.getElementById("waterStats").innerText=water+" ml";

  const existingIndex=history.findIndex(h=>h.date===date);
  if(existingIndex>=0) history[existingIndex]={date,weight,height,workout:workoutType,calories,sleep,water};
  else history.push({date,weight,height,workout:workoutType,calories,sleep,water});
  localStorage.setItem("history",JSON.stringify(history));
  updateCharts();
});

let caloriesChart, weightChart, workoutPieChart;
let caloriesProgress, sleepProgress, waterProgress;

function updateCharts(){
  const labels=history.map(h=>h.date);
  const caloriesData=history.map(h=>h.calories);
  const weightData=history.map(h=>h.weight);
  const workoutCounts={};
  history.forEach(h=>workoutCounts[h.workout]=(workoutCounts[h.workout]||0)+1);
  const pieLabels=Object.keys(workoutCounts);
  const pieData=Object.values(workoutCounts);

  const ctxCal=document.getElementById("caloriesChart").getContext("2d");
  const ctxWeight=document.getElementById("weightChart").getContext("2d");
  const ctxPie=document.getElementById("workoutPieChart").getContext("2d");

  if(caloriesChart) caloriesChart.destroy();
  if(weightChart) weightChart.destroy();
  if(workoutPieChart) workoutPieChart.destroy();

  caloriesChart=new Chart(ctxCal,{
    type:'bar',
    data:{labels,datasets:[{label:'Calories',data:caloriesData,backgroundColor:'#1f3c88',borderColor:'#1f3c88',borderWidth:1}]},
    options:{responsive:true,plugins:{legend:{display:false}},scales:{x:{grid:{color:'#eee'},ticks:{color:'#333'}},y:{grid:{color:'#eee'},ticks:{color:'#333'}}}}
  });

  weightChart=new Chart(ctxWeight,{
    type:'line',
    data:{labels,datasets:[{label:'Weight (kg)',data:weightData,borderColor:'#1f3c88',backgroundColor:'rgba(31,60,136,0.2)',fill:true,tension:0.3,pointBackgroundColor:'#1f3c88',pointBorderColor:'#fff',pointRadius:5}]},
    options:{responsive:true,plugins:{legend:{labels:{color:'#333'}}},scales:{x:{grid:{color:'#eee'},ticks:{color:'#333'}},y:{grid:{color:'#eee'},ticks:{color:'#333'}}}}
  });

  workoutPieChart=new Chart(ctxPie,{
    type:'pie',
    data:{labels:pieLabels,datasets:[{data:pieData,backgroundColor:['#1f3c88','#6a8caf','#8ab6d6','#b0c4de','#d9e4f5']}]},
    options:{responsive:true,plugins:{legend:{position:'bottom',labels:{color:'#333'}}}}
  });

  updateProgressBars();
}

function updateProgressBars(){
  const latest=history.length? history[history.length-1]:{calories:0,sleep:0,water:0};
  const ctxC=document.getElementById("caloriesProgress").getContext("2d");
  const ctxS=document.getElementById("sleepProgress").getContext("2d");
  const ctxW=document.getElementById("waterProgress").getContext("2d");

  if(caloriesProgress) caloriesProgress.destroy();
  if(sleepProgress) sleepProgress.destroy();
  if(waterProgress) waterProgress.destroy();

  caloriesProgress=new Chart(ctxC,{type:'doughnut',data:{datasets:[{data:[latest.calories,dailyGoals.calories-latest.calories>0?dailyGoals.calories-latest.calories:0],backgroundColor:['#1f3c88','#eee'],borderWidth:2}]},options:{cutout:'70%',responsive:true,plugins:{legend:{display:false}},animation:{animateRotate:true,animateScale:true}}});

  sleepProgress=new Chart(ctxS,{type:'doughnut',data:{datasets:[{data:[latest.sleep,dailyGoals.sleep-latest.sleep>0?dailyGoals.sleep-latest.sleep:0],backgroundColor:['#6a8caf','#eee'],borderWidth:2}]},options:{cutout:'70%',responsive:true,plugins:{legend:{display:false}},animation:{animateRotate:true,animateScale:true}}});

  waterProgress=new Chart(ctxW,{type:'doughnut',data:{datasets:[{data:[latest.water,dailyGoals.water-latest.water>0?dailyGoals.water-latest.water:0],backgroundColor:['#8ab6d6','#eee'],borderWidth:2}]},options:{cutout:'70%',responsive:true,plugins:{legend:{display:false}},animation:{animateRotate:true,animateScale:true}}});
}

updateCharts();
document.getElementById("date").valueAsDate=new Date();
