function checkValue(name,v,type,required,checked,bad){
 if(bad)return 'Enter a valid value.';
 if(type==='checkbox')return required&&!checked?'Please provide consent.':'';
 if(!v)return required?'This field is required.':'';
 const limits={name:100,email:254,phone:24,location:100,education:150,industry:100,expertise:150,message:2000,cover:5000,portfolio:500,linkedin:500,github:500};
 if(limits[name]&&v.length>limits[name])return `Maximum ${limits[name]} characters.`;
 if(name==='name'&&(!/^[\p{L}\p{M}]+(?:[ .’'\-]+[\p{L}\p{M}]+)*\.?$/u.test(v)||v.length<2))return 'Enter a valid name using letters, spaces, apostrophes or hyphens.';
 if(type==='email'&&(!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(v)||v.split('@')[0].length>64||v.includes('..')))return 'Enter a valid email address.';
 if(name==='phone'&&(!/^\+?[0-9 ()-]+$/.test(v)||v.replace(/\D/g,'').length<7||v.replace(/\D/g,'').length>15||/^(\d)\1+$/.test(v.replace(/\D/g,''))))return 'Enter a valid phone number with 7–15 digits.';
 if(type==='number'&&(!/^\d+(?:\.\d{1,2})?$/.test(v)||!Number.isFinite(+v)||+v<0||+v>70))return 'Enter experience from 0 to 70 years (up to two decimal places).';
 if(['location','education','industry','expertise'].includes(name)&&(!/\p{L}/u.test(v)||/[<>]/.test(v)))return 'Enter meaningful text without angle brackets.';
 if(type==='url'){try{const u=new URL(v);if(!['http:','https:'].includes(u.protocol)||!u.hostname.includes('.')||u.username||u.password||/\s/.test(v))throw Error();if(name==='linkedin'&&(!/(^|\.)linkedin\.com$/i.test(u.hostname)||!/^\/in\/[^/]+/.test(u.pathname)))throw Error();if(name==='github'&&(!/^(www\.)?github\.com$/i.test(u.hostname)||!/^\/[a-z0-9-]+\/?$/i.test(u.pathname)))throw Error()}catch{return 'Enter a valid '+(name==='portfolio'?'website':name==='linkedin'?'LinkedIn profile':'GitHub profile')+' URL.'}}
 return '';
}
function restrictCandidateInput(name,value){
 if(name==='name')return value.replace(/[^\p{L}\p{M} .’'\-]/gu,'');
 if(name==='phone'){let v=value.replace(/[^0-9+ ()-]/g,'');v=v.replace(/(?!^)\+/g,'');let count=0;return v.replace(/\d/g,d=>++count<=15?d:'');}
 if(name==='experience'){let v=value.replace(/[^0-9.]/g,'');const dot=v.indexOf('.');if(dot>=0)v=v.slice(0,dot+1)+v.slice(dot+1).replace(/\./g,'').slice(0,2);return v.slice(0,5);}
 if(['location','education','industry','expertise'].includes(name))return value.replace(/[<>]/g,'');
 if(['email','portfolio','linkedin','github'].includes(name))return value.replace(/\s/g,'');
 return value;
}
function installInputRestriction(el){
 if(el.name==='experience'&&el.type==='number'){el.type='text';el.inputMode='decimal';el.maxLength=5;el.dataset.validationType='number';}
 if(el.name==='phone')el.inputMode='tel';
 if(!['name','phone','experience','location','education','industry','expertise','email','portfolio','linkedin','github'].includes(el.name))return;
 function clean(){const old=el.value,next=restrictCandidateInput(el.name,old);if(old===next)return;const pos=el.selectionStart;el.value=next;if(pos!==null)try{const p=restrictCandidateInput(el.name,old.slice(0,pos)).length;el.setSelectionRange(p,p)}catch{}}
 el.addEventListener('beforeinput',e=>{if(e.isComposing||e.inputType!=='insertText'||!e.data)return;if(restrictCandidateInput(el.name,e.data)===''&&e.data!=='')e.preventDefault();});
 el.addEventListener('input',e=>{if(!e.isComposing)clean()});el.addEventListener('compositionend',clean);el.addEventListener('change',clean);
}
export function setupValidation(f,kind){f.noValidate=true;const limits={name:100,email:254,phone:24,location:100,education:150,industry:100,expertise:150,message:2000,cover:5000,portfolio:500,linkedin:500,github:500};const controls=[...f.querySelectorAll('input,select,textarea')];const status=f.querySelector('.status');let busy=false;
 controls.forEach((el,i)=>{if(limits[el.name])el.maxLength=limits[el.name];if(el.type==='number'){el.min=0;el.max=70;el.step='.01'}installInputRestriction(el);const err=document.createElement('span');err.className='field-error';err.id=f.id+'-error-'+i;el.closest('label').append(err);el.setAttribute('aria-describedby',err.id);el.addEventListener('blur',()=>validate(el));el.addEventListener('input',()=>{if(el.getAttribute('aria-invalid')==='true')validate(el)});el.addEventListener('change',()=>validate(el))});
 function show(el,msg){document.getElementById(el.getAttribute('aria-describedby')).textContent=msg;el.setAttribute('aria-invalid',String(!!msg));return !msg}
 function validate(el){let msg=checkValue(el.name,el.value.trim(),el.dataset.validationType||el.type,el.required,el.checked,el.validity.badInput);if(!msg&&el.type==='email'&&el.validity.typeMismatch)msg='Enter a valid email address.';if(!msg&&el.type==='file'){const file=el.files[0];if(!file||! /\.(pdf|docx)$/i.test(file.name)||file.size===0||file.size>5242880)msg='Choose a non-empty PDF or DOCX up to 5 MB.'}return show(el,msg)}
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;const invalid=controls.filter(el=>!validate(el));status.classList.toggle('error',!!invalid.length);if(invalid.length){status.textContent='';invalid[0].focus();return}busy=true;const button=f.querySelector('button[type=submit],button:not([type])');button.disabled=true;try{const el=f.elements.resume;const file=el.files[0];const bytes=new Uint8Array(await file.arrayBuffer());const pdf=bytes[0]===37&&bytes[1]===80&&bytes[2]===68&&bytes[3]===70&&bytes[4]===45;const zip=bytes[0]===80&&bytes[1]===75&&bytes[2]===3&&bytes[3]===4;const docx=zip&&new TextDecoder().decode(bytes).includes('word/document.xml')&&new TextDecoder().decode(bytes).includes('[Content_Types].xml');if(!(/\.pdf$/i.test(file.name)?pdf:docx)){show(el,'File contents do not match a PDF or DOCX.');status.classList.add('error');status.textContent='Please select a valid resume file.';el.focus();return}status.textContent='Demo '+kind+' successful. No information was sent or saved.';f.reset();controls.forEach(el=>{show(el,'');el.removeAttribute('aria-invalid')})}catch{status.classList.add('error');status.textContent='Unable to read the resume. Please select it again.'}finally{busy=false;button.disabled=false}};
}
