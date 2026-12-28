const KEY='sbai_v1';
const DB={
  get(){const d=localStorage.getItem(KEY);if(d)return JSON.parse(d);
    const init={budget:3000,ui:{cat:'all',range:'month',onlyOut:true,withWarn:true},bills:[
      {id:1,type:'支出',cat:'餐饮',money:1248,date:new Date().getFullYear()+'-'+(new Date().getMonth()+1)+'-05',remark:'食堂+外卖'},
      {id:2,type:'支出',cat:'学习',money:380,date:new Date().getFullYear()+'-'+(new Date().getMonth()+1)+'-08',remark:'教材/网课'},
      {id:3,type:'支出',cat:'娱乐',money:520,date:new Date().getFullYear()+'-'+(new Date().getMonth()+1)+'-12',remark:'电影/聚会'},
      {id:4,type:'支出',cat:'购物',money:726,date:new Date().getFullYear()+'-'+(new Date().getMonth()+1)+'-15',remark:'日用品+衣物'},
      {id:5,type:'支出',cat:'交通',money:412,date:new Date().getMonth()>0?new Date().getFullYear()+'-'+new Date().getMonth()+'-03':(new Date().getFullYear()-1)+'-12-03',remark:'公交+回家'}
    ]};localStorage.setItem(KEY,JSON.stringify(init));return init;},
  set(d){localStorage.setItem(KEY,JSON.stringify(d));}
};
const Y=n=>'¥'+Number(n||0).toLocaleString('zh-CN');
function inRange(b,range){
  const now=new Date(), d=new Date(b.date);
  if(range==='month')return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();
  if(range==='3')return (now-d)<=95 * 864e5&&d<=now;
  return d.getFullYear()===now.getFullYear();
}
function summary(range,type){
  const d=DB.get(), rows=d.bills.filter(b=>inRange(b,range)&&(!type||b.type===type));
  const cat={};let total=0,inSum=0,count=0;
  rows.forEach(b=>{if(b.type==='支出'){cat[b.cat]=(cat[b.cat]||0)+b.money;total+=b.money;count++;}else{inSum+=b.money;}});
  return {cat,total,in:inSum,count};
}
function delBill(id){const d=DB.get();d.bills=d.bills.filter(b=>b.id!==id);DB.set(d);render();}
function render(){
  const d=DB.get(), ui=d.ui||{}, range=ui.range||'month', catF=ui.cat||'all';
  const s=summary(range,''), scat=summary(range,'支出');
  document.getElementById('cIn').textContent=Y(s.in);
  document.getElementById('cOut').textContent=Y(scat.total);
  document.getElementById('cBudget').textContent=Y(d.budget);
  document.getElementById('cLeft').textContent=Y(s.in-scat.total);
  const w=document.getElementById('warnBar');
  if(ui.withWarn===false)w.style.display='none';
  else if(scat.total>d.budget){w.className='warn';w.style.display='block';w.textContent='⚠ 预算预警：本期支出 '+Y(scat.total)+' 已超出预算 '+Y(d.budget)+'，超出 '+Y(scat.total-d.budget)+'，建议控制娱乐与购物类开销。';}
  else{w.className='warn ok';w.style.display='block';w.textContent='✓ 本期支出 '+Y(scat.total)+' 在预算 '+Y(d.budget)+' 以内，结余 '+Y(s.in-scat.total)+'，保持得不错。';}
  const pieData=Object.entries(scat.cat).filter(([k])=>catF==='all'||k===catF).map(([name,value])=>({name,value}));
  const pie=echarts.init(document.getElementById('pie'));
  pie.setOption({tooltip:{trigger:'item'},legend:{bottom:0},series:[{type:'pie',radius:['40%','68%'],data:pieData}]},true);
  const months=[...new Set(d.bills.map(b=>b.date.slice(0,7)))].sort().slice(-6);
  const inArr=months.map(m=>d.bills.filter(b=>b.date.slice(0,7)===m&&b.type==='收入').reduce((a,b)=>a+b.money,0));
  const outArr=months.map(m=>d.bills.filter(b=>b.date.slice(0,7)===m&&b.type==='支出').reduce((a,b)=>a+b.money,0));
  const line=echarts.init(document.getElementById('line'));
  line.setOption({tooltip:{trigger:'axis'},legend:{data:['收入','支出']},xAxis:{type:'category',data:months},yAxis:{type:'value'},
    series:[{name:'收入',type:'line',smooth:true,data:inArr,itemStyle:{color:'#2ea44f'},areaStyle:{opacity:.12}},
            {name:'支出',type:'line',smooth:true,data:outArr,itemStyle:{color:'#e5484d'},areaStyle:{opacity:.12}}]},true);
  const rows=d.bills.filter(b=>inRange(b,range)&&(catF==='all'||b.cat===catF)&&(ui.onlyOut===false||b.type==='支出'));
  document.getElementById('billBody').innerHTML=rows.map(b=>`<tr><td>${b.date}</td><td>${b.type==='收入'?'<span style="color:#2ea44f;font-weight:800">收入</span>':'<span style="color:#e5484d;font-weight:800">支出</span>'}</td><td>${b.cat}</td><td><b>${Y(b.money)}</b></td><td>${b.remark||'—'}</td><td class="del" onclick="delBill(${b.id})">删除</td></tr>`).join('')||'<tr><td colspan="6" style="text-align:center;color:#7a8296">暂无账单，点“记一笔”添加</td></tr>';
  window.addEventListener('resize',()=>{pie.resize();line.resize();});
}