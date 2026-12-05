/* زر صغير يفتح صفحة الشيفتات من الرئيسية فقط — ملف مستقل ما بيغيّر أي شيء تاني */
(function(){
  var a=document.createElement('a');
  a.href='shifts.html';a.id='shiftsLink';a.setAttribute('aria-label','عدّاد الشيفتات');a.textContent='💼';
  a.style.cssText='position:fixed;z-index:60;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);width:38px;height:38px;border-radius:50%;display:none;align-items:center;justify-content:center;font-size:19px;text-decoration:none;background:rgba(255,255,255,.92);box-shadow:0 3px 12px rgba(0,0,0,.22)';
  document.body.appendChild(a);
  function sync(){var h=document.getElementById('homePage');a.style.display=(h&&h.classList.contains('active'))?'flex':'none'}
  setInterval(sync,500);sync();
})();
