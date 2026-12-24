import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const data={};vm.runInNewContext(read('dist/course-data.js'),data);
const original=data.ATLAS_COURSES[0];
const other=JSON.parse(JSON.stringify(original));
other.id='another-course';other.title='Another Course';other.category='其他方向';
other.lectures=other.lectures.slice(0,1);
other.lectures[0].article.file='./course-articles/another-course/lecture-01.html';
const html=read('dist/index.html');
class Element{
  constructor(){
    this.value='';this.innerHTML='';this.textContent='';this.hidden=false;this.listeners={};this.attributes={};this.classes=new Set();
    this.classList={
      add:(...names)=>names.forEach(name=>this.classes.add(name)),
      remove:(...names)=>names.forEach(name=>this.classes.delete(name)),
      toggle:(name,force)=>{const on=force===undefined?!this.classes.has(name):Boolean(force);if(on)this.classes.add(name);else this.classes.delete(name);return on;},
      contains:name=>this.classes.has(name),
    };
  }
  addEventListener(event,fn){this.listeners[event]=fn;}
  setAttribute(name,value){this.attributes[name]=String(value);}
  querySelectorAll(){return [];}
  contains(){return false;}
  scrollIntoView(){}
}
const elements=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(match=>[match[1],new Element()]));
const storage=new Map([['atlas-course-directory-collapsed','0']]);
const pending=[];let deferred=false,fetches=0;
const context=vm.createContext({
  ATLAS_COURSES:[...data.ATLAS_COURSES,other],URLSearchParams,requestAnimationFrame:fn=>fn(),
  localStorage:{
    getItem:key=>storage.get(key)??null,
    setItem:(key,value)=>storage.set(key,String(value)),
    removeItem:key=>storage.delete(key),
  },
  document:{getElementById:id=>elements.get(id),title:''},
  fetch:async file=>{
    fetches++;
    const cleanFile=file.split('?')[0];
    const response={ok:true,text:async()=>cleanFile.includes('another-course')?'<p>Another course article</p>':read('dist/'+cleanFile.replace(/^\.\//,''))};
    return deferred?new Promise(resolve=>pending.push(()=>resolve(response))):response;
  },
});
vm.runInContext(read('dist/courses.js'),context);
const render=query=>context.AtlasCourses.render(new URLSearchParams(query));
const element=id=>elements.get(id);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
context.AtlasCourses.init();
render('');
assert.equal(element('course-catalog-view').hidden,false);
assert.equal(element('course-home-view').hidden,true);
assert.ok(element('courses-grid').innerHTML.includes('Another Course'));
assert.ok(element('courses-grid').innerHTML.includes('course-card-origin'));
assert.ok(element('courses-grid').innerHTML.includes('Stanford University')&&element('courses-grid').innerHTML.includes('Spring 2026'));
assert.ok(element('courses-grid').innerHTML.includes('Nanjing University')&&element('courses-grid').innerHTML.includes('Fall 2026')&&element('courses-grid').innerHTML.includes('生成式软件工程'));
assert.ok(element('courses-grid').innerHTML.includes('Transformers 联合前沿专题（V6）'));
assert.ok(element('courses-grid').innerHTML.includes('Georgia Institute of Technology')&&element('courses-grid').innerHTML.includes('大语言模型前沿研讨'));
assert.ok(element('courses-grid').innerHTML.includes('CS 329Z')&&element('courses-grid').innerHTML.includes('AI Agent 系统工程'));
assert.ok(element('courses-grid').innerHTML.includes('Massachusetts Institute of Technology')&&element('courses-grid').innerHTML.includes('自我演化人工智能'));
assert.ok(element('courses-grid').innerHTML.includes('Harvard University')&&element('courses-grid').innerHTML.includes('现代 AI 系统：Agent 与系统优化'));
assert.ok(element('courses-grid').innerHTML.includes('CS 312')&&element('courses-grid').innerHTML.includes('深度学习炼金术'));
assert.ok(element('courses-grid').innerHTML.includes('Columbia University')&&element('courses-grid').innerHTML.includes('AI 原生计算系统'));
assert.ok(element('courses-grid').innerHTML.includes('CS146S')&&element('courses-grid').innerHTML.includes('现代软件开发者'));
assert.ok(element('courses-grid').innerHTML.includes('Carnegie Mellon University')&&element('courses-grid').innerHTML.includes('11-768'));
assert.equal(fetches,0,'Catalog must not download lecture bodies');
element('courses-query').value='不存在的课程';element('courses-query').listeners.input();
assert.ok(element('courses-grid').innerHTML.includes('没有找到'));
element('courses-query').value='CS336';element('courses-query').listeners.input();
assert.ok(!element('courses-grid').innerHTML.includes('Another Course'));
render('course=cs336');
assert.equal(element('course-home-view').hidden,false);
assert.equal(element('course-reading-view').hidden,true);
assert.ok(element('course-home-origin').innerHTML.includes('Stanford University')&&element('course-home-origin').innerHTML.includes('Spring 2026'),'Course home hero must prominently display university and term');
assert.ok(element('course-home-meta').textContent.includes('Stanford University')&&element('course-home-meta').textContent.includes('Spring 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,18);
assert.ok(element('course-schedule').innerHTML.includes('暂未找到官方公开课件'));
assert.equal(fetches,0,'Course home must not download lecture bodies');
element('course-home-query').value='AlpacaFarm';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-16'));
element('course-home-query').value='';element('course-stage-filter').value='0';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,4);
render('course=cs336&lecture=lecture-01');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.equal(element('page-courses').classList.contains('is-reading-view'),true);
assert.equal(storage.has('atlas-course-directory-collapsed'),false,'Legacy persisted directory state should be cleared');
assert.equal(element('course-directory').hidden,true,'Course directory should default to collapsed 2-column reading mode');
assert.equal(element('course-layout').classList.contains('is-directory-collapsed'),true);
assert.equal(element('course-directory-expand').hidden,false);
element('course-directory-expand').listeners.click();
assert.equal(element('course-directory').hidden,false);
assert.equal(element('course-layout').classList.contains('is-directory-collapsed'),false);
assert.equal(element('course-directory-expand').hidden,true);
assert.equal(storage.has('atlas-course-directory-collapsed'),false,'Expanding directory should stay session-only so fresh loads default to 2-column mode');
element('course-directory-collapse').listeners.click();
assert.equal(element('course-directory').hidden,true);
assert.equal(element('course-layout').classList.contains('is-directory-collapsed'),true);
assert.equal(element('course-directory-expand').hidden,false);
element('course-directory-expand').listeners.click();
assert.equal(element('course-directory').hidden,false);
render('course=cs336');
assert.equal(element('page-courses').classList.contains('is-reading-view'),false);
render('course=cs336&lecture=lecture-01');await tick();
assert.equal(element('course-directory').hidden,true,'Re-entering reading view from course home should default back to 2-column mode');
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-reader-course').textContent.includes('Stanford University')&&element('course-reader-course').textContent.includes('Spring 2026'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs336&amp;lecture=lecture-01&amp;section='));
const previousFetches=fetches;
render('lecture=lecture-01');await tick();
assert.equal(fetches,previousFetches,'Legacy link should reuse the loaded article');
render('course=another-course&lecture=lecture-01');await tick();
assert.ok(element('course-article-body').innerHTML.includes('Another course article'),'Lecture ids must be scoped by course');
assert.ok(element('course-list').innerHTML.includes('course=another-course'));
render('course=gse');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Nanjing University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,18);
element('course-home-query').value='人因软件工程';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-17'));
element('course-home-query').value='开源软件与生态';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-15'));
element('course-home-query').value='DeepSeek Harness';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-09'));
element('course-home-query').value='';element('course-stage-filter').value='0';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,2);
render('course=gse&lecture=lecture-01');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-reader-course').textContent.includes('Nanjing University')&&element('course-reader-course').textContent.includes('Fall 2026'));
assert.ok(element('course-article-toc').innerHTML.includes('course=gse&amp;lecture=lecture-01&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=gse&amp;lecture=lecture-01&amp;section=course-footnote-01-1'));
render('course=gse&lecture=lecture-18');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-toc').innerHTML.includes('course=gse&amp;lecture=lecture-18&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=gse&amp;lecture=lecture-18&amp;section=course-footnote-18-1'));
render('course=cs25-v6');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Stanford University')&&element('course-home-origin').innerHTML.includes('Spring 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,9);
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-03')&&element('course-schedule').innerHTML.includes('lecture=lecture-07'),'Completed CS25 units 03 and 07 must be published');
element('course-home-query').value='JEPA';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-02'));
element('course-home-query').value='';element('course-stage-filter').value='1';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,3);
render('course=cs25-v6&lecture=lecture-04');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs25-v6&amp;lecture=lecture-04&amp;section='));
render('course=cs8803-llm');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Georgia Institute of Technology')&&element('course-home-origin').innerHTML.includes('Spring 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,23);
element('course-home-query').value='Chinchilla';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-23'));
element('course-home-query').value='';element('course-stage-filter').value='2';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,6);
render('course=cs8803-llm&lecture=lecture-23');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-reader-course').textContent.includes('Georgia Institute of Technology')&&element('course-reader-course').textContent.includes('Spring 2026'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs8803-llm&amp;lecture=lecture-23&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=cs8803-llm&amp;lecture=lecture-23&amp;section=course-footnote-23-1'));
render('course=cs8803-llm&lecture=lecture-10');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'CS 8803-LLM L10 must render embedded 3B1B animation');
render('course=cs329z');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Stanford University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,19);
element('course-home-query').value='Terminal-Bench';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-10'));
element('course-home-query').value='';element('course-stage-filter').value='3';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,6);
render('course=cs329z&lecture=lecture-08');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'CS 329Z L08 must render embedded 3B1B animation');
render('course=cs329z&lecture=lecture-19');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs329z&amp;lecture=lecture-19&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=cs329z&amp;lecture=lecture-19&amp;section=course-footnote-19-1'));
render('course=mas-s62');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Massachusetts Institute of Technology')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,9);
element('course-home-query').value='AlphaEvolve';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-03'));
element('course-home-query').value='World Models';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-09'));
element('course-home-query').value='';element('course-stage-filter').value='2';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,4);
render('course=mas-s62&lecture=lecture-04');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'MAS.S62 L04 must render embedded 3B1B animation');
render('course=mas-s62&lecture=lecture-09');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=mas-s62&amp;lecture=lecture-09&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=mas-s62&amp;lecture=lecture-09&amp;section=course-footnote-09-1'));
render('course=cs2680');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Harvard University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,14);
element('course-home-query').value='PagedAttention';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-11'));
element('course-home-query').value='Quantization';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-13'));
element('course-home-query').value='';element('course-stage-filter').value='3';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,6);
render('course=cs2680&lecture=lecture-11');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'CS 2680 L11 must render embedded 3B1B animation');
render('course=cs2680&lecture=lecture-14');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs2680&amp;lecture=lecture-14&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=cs2680&amp;lecture=lecture-14&amp;section=course-footnote-14-1'));
render('course=cs312');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Stanford University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,12);
element('course-home-query').value='Muon';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-04'));
element('course-home-query').value='';element('course-stage-filter').value='1';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,4);
render('course=cs312&lecture=lecture-06');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'CS 312 L06 must render embedded 3B1B animation');
render('course=cs312&lecture=lecture-12');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs312&amp;lecture=lecture-12&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=cs312&amp;lecture=lecture-12&amp;section=course-footnote-12-1'));
render('course=coms6998');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Columbia University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,11);
element('course-home-query').value='KernelBench';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-08'));
element('course-home-query').value='Architecture 2.0';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-10'));
element('course-home-query').value='';element('course-stage-filter').value='3';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,3);
render('course=coms6998&lecture=lecture-04');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'COMS 6998 L04 must render embedded 3B1B animation');
render('course=coms6998&lecture=lecture-11');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=coms6998&amp;lecture=lecture-11&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=coms6998&amp;lecture=lecture-11&amp;section=course-footnote-11-1'));
render('course=cs146s');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Stanford University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,9);
element('course-home-query').value='Software Factory';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-08'));
element('course-home-query').value='RePPIT';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-02'));
element('course-home-query').value='';element('course-stage-filter').value='2';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,3);
render('course=cs146s&lecture=lecture-02');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'CS146S L02 must render embedded 3B1B animation');
render('course=cs146s&lecture=lecture-09');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cs146s&amp;lecture=lecture-09&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=cs146s&amp;lecture=lecture-09&amp;section=course-footnote-09-1'));
render('course=cmu-11768');
assert.equal(element('course-home-view').hidden,false);
assert.ok(element('course-home-origin').innerHTML.includes('Carnegie Mellon University')&&element('course-home-origin').innerHTML.includes('Fall 2026'));
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,21);
element('course-home-query').value='OpenHands';element('course-home-query').listeners.input();
assert.ok(element('course-schedule').innerHTML.includes('lecture=lecture-14'));
element('course-home-query').value='';element('course-stage-filter').value='3';element('course-stage-filter').listeners.change();
assert.equal((element('course-schedule').innerHTML.match(/class="course-schedule-card"/g)||[]).length,5);
render('course=cmu-11768&lecture=lecture-20');await tick();
assert.ok(element('course-article-body').innerHTML.includes('<video '),'CMU 11-768 L20 must render embedded 3B1B animation');
render('course=cmu-11768&lecture=lecture-21');await tick();
assert.equal(element('course-reading-view').hidden,false);
assert.ok(element('course-article-body').innerHTML.includes('course-native-article'));
assert.ok(element('course-article-toc').innerHTML.includes('course=cmu-11768&amp;lecture=lecture-21&amp;section='));
assert.ok(element('course-article-body').innerHTML.includes('course=cmu-11768&amp;lecture=lecture-21&amp;section=course-footnote-21-1'));
render('course=missing');assert.equal(element('course-missing-view').hidden,false);
render('course=cs336&lecture=missing');assert.equal(element('course-missing-view').hidden,false);
deferred=true;render('course=cs336&lecture=lecture-18');
render('');const before=element('course-article-body').innerHTML;
pending.forEach(resolve=>resolve());await tick();
assert.equal(element('course-article-body').innerHTML,before,'Stale fetch must not overwrite hidden reader');
assert.equal(element('course-catalog-view').hidden,false);

// Exercise the real synchronizer with two independent courses sharing a lecture id.
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-course-sync-'));
try{
  fs.copyFileSync(path.join(root,'sync-courses.mjs'),path.join(temp,'sync-courses.mjs'));
  const fixtures=[original,other].map(course=>({...course,lectures:course.lectures.slice(0,1).map(lecture=>{
    const {article,...metadata}=lecture;return metadata;
  })}));
  fs.mkdirSync(path.join(temp,'content/course-articles'),{recursive:true});
  fs.writeFileSync(path.join(temp,'content/courses.json'),JSON.stringify({courses:fixtures}));
  for(const course of fixtures){
    const article=JSON.parse(JSON.stringify(original.lectures[0].article));
    delete article.lead;delete article.takeaway;
    article.file=`./course-articles/${course.id}/lecture-01.html`;
    const directory=path.join(temp,'dist/course-articles',course.id);
    fs.mkdirSync(directory,{recursive:true});fs.writeFileSync(path.join(directory,'lecture-01.html'),'<p>Fixture article</p>');
    fs.writeFileSync(path.join(directory,'index.json'),JSON.stringify({courseId:course.id,lectures:[article]}));
    fs.writeFileSync(path.join(temp,'content/course-articles',course.id+'.json'),JSON.stringify({courseId:course.id,lectures:[{lectureId:'lecture-01',lead:course.title+' lead',takeaway:'takeaway'}]}));
  }
  const result=spawnSync(process.execPath,['sync-courses.mjs'],{cwd:temp,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const generated={};vm.runInNewContext(fs.readFileSync(path.join(temp,'dist/course-data.js'),'utf8'),generated);
  assert.equal(generated.ATLAS_COURSES.length,2);
  assert.equal(generated.ATLAS_COURSES[1].lectures[0].article.lead,'Another Course lead');
  assert.ok(generated.ATLAS_COURSES[1].lectures[0].article.file.includes('/another-course/'));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
console.log('PASS: course catalog/home/reader routes, old links, full-text/stage filters, missing pages, lazy loading, stale requests and independent multi-course sync.');
