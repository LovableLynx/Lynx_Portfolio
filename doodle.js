// The bug on the photo: catch it and it turns green. It comes back a few seconds later.
(function () {
  var bug = document.getElementById('bug'), msg = document.getElementById('me-caught');
  if (!bug) return;
  var n = 0;
  bug.addEventListener('click', function () {
    if (bug.classList.contains('caught')) return;
    n++;
    bug.classList.add('caught');
    bug.setAttribute('aria-label', 'Bug caught');
    msg.textContent = n === 1 ? 'caught it! now I retest the fix' : 'caught ' + n + ' times. it keeps coming back…';
    setTimeout(function () {
      bug.classList.remove('caught');
      bug.setAttribute('aria-label', 'A bug is crawling on the photo. Catch it.');
      msg.textContent = '';
    }, 4000);
  });
})();

