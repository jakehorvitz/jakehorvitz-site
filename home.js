/* The page works without this file. It does two small things:
   1. points every "email" link at the one address written in index.html (#email)
   2. shows a button that copies that address, for people whose email is not set up on the device */
(function () {
  var email = document.getElementById('email');
  document.querySelectorAll('[data-email]').forEach(function (a) { a.href = email.href; });

  var button = document.getElementById('copy');
  var said = document.getElementById('copied');
  if (!navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', function () {
    navigator.clipboard.writeText(email.textContent).then(
      function () { said.textContent = 'Copied.'; },
      function () { said.textContent = 'Could not copy. Press and hold the address instead.'; }
    );
  });
})();
