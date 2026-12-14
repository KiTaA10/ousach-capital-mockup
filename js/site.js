const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');
const mobile = window.matchMedia('(max-width: 720px)');
const atlasDropdown = navigation.querySelector('.nav-dropdown');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobile.matches && !open;
  if (!open) atlasDropdown.open = false;
}

function resetMenu() {
  const menuHadFocus = navigation.contains(document.activeElement);
  const buttonHadFocus = document.activeElement === menuButton;

  menuButton.hidden = !mobile.matches;
  setMenu(false);

  if (mobile.matches && menuHadFocus) menuButton.focus();
  if (!mobile.matches && buttonHadFocus) navigation.querySelector('a').focus();
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;

  const destination = link.pathname === window.location.pathname && link.hash
    ? document.getElementById(link.hash.slice(1))
    : null;
  if (mobile.matches && destination) {
    destination.tabIndex = -1;
    destination.focus({ preventScroll: true });
  }
  if (mobile.matches) setMenu(false);
  else atlasDropdown.open = false;
});

document.addEventListener('click', (event) => {
  if (!atlasDropdown.contains(event.target)) atlasDropdown.open = false;
});

navigation.addEventListener('focusout', (event) => {
  // Transient focus loss can happen before a pointer click activates its link.
  if (event.relatedTarget && !atlasDropdown.contains(event.relatedTarget)) atlasDropdown.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && atlasDropdown.open) {
    atlasDropdown.open = false;
    atlasDropdown.querySelector('summary').focus();
    return;
  }
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

mobile.addEventListener('change', resetMenu);
resetMenu();
