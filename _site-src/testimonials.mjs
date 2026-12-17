// Strictly allowlist what may leave the review service.
function check(ok){if(!ok)throw Error('Invalid public testimonial data')}
function fields(x,keys){
  check(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k)))
}
function validText(s,n){
  return typeof s==='string'&&s.trim()&&s.length<=n&&!/[\x00-\x08\x0b-\x1f\u202a-\u202e\u2066-\u2069]|https?:|www\.|@/i.test(s)
}
export function validateEntry(x){
  fields(x,['id','credit','quote','rating','name','role','industry','work'])
  check(typeof x.id==='string'&&/^[a-z0-9-]{8,64}$/i.test(x.id))
  check(validText(x.quote,650)&&Number.isInteger(x.rating)&&x.rating>=0&&x.rating<=5)
  check(['anonymous','context','named'].includes(x.credit))
  for(const field of ['role','work','industry','name']){
    if(Object.hasOwn(x,field))check(x.credit!=='anonymous'&&validText(x[field],70))
  }
  check(x.credit==='named'?!!x.name:!x.name)
  if(x.credit==='context')check(x.role||x.industry||x.work)
  return x
}
