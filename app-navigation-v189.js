function initAppNavigation() {
  var home = document.getElementById('preview-home');
  var grid = document.getElementById('preview-grid');
  var sectionBar = document.getElementById('preview-section-bar');
  var main = document.getElementById('main-content-w3x4');
  var toolbar = document.getElementById('flight-info-toolbar');
  var items = Array.from(document.querySelectorAll('#bottom-nav-k1 .bottom-tab'));
  var showingChoices = false;
  var activeTab = 'pts';
  var workspace = document.createElement('div');
  var content = document.createElement('div');
  workspace.className = 'preview-workspace';
  content.className = 'preview-content';
  home.parentNode.insertBefore(toolbar, home);
  home.parentNode.insertBefore(workspace, home);
  workspace.appendChild(home);
  workspace.appendChild(content);
  content.appendChild(sectionBar);
  content.appendChild(main);
  var navHandle = document.createElement('button');
  navHandle.type = 'button';
  navHandle.id = 'preview-nav-handle';
  navHandle.setAttribute('aria-controls', 'preview-home');
  navHandle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>';
  workspace.appendChild(navHandle);
  function setNavigationCollapsed(collapsed) {
    workspace.classList.toggle('nav-collapsed', collapsed);
    home.inert = collapsed;
    navHandle.setAttribute('aria-expanded', String(!collapsed));
    navHandle.setAttribute('aria-label', collapsed ? 'Open navigation' : 'Close navigation');
    navHandle.title = collapsed ? 'Open navigation' : 'Close navigation';
  }
  setNavigationCollapsed(false);
  navHandle.addEventListener('click', function() {
    setNavigationCollapsed(!workspace.classList.contains('nav-collapsed'));
  });
  window.addEventListener('resize', function() {
    if (window.matchMedia('(max-width: 600px)').matches && workspace.classList.contains('nav-collapsed')) {
      setNavigationCollapsed(false);
    }
  });

  var roundedInputs = KG_MEASUREMENT_KEYS.map(function(key) { return document.getElementById('f-' + key); });
  var formatter = new Intl.NumberFormat('en-US', { useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function displayRounded(input) {
    if (input.dataset.kgInvalid === 'true' || (document.activeElement === input && !input.readOnly)) return;
    var raw = state[input.dataset.key];
    var value = raw === null || raw === undefined ? '' : String(raw);
    var trimmed = value.trim();
    var number = Number(trimmed);
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed) &&
        Number.isFinite(number) && Number.isSafeInteger(Math.trunc(number))) {
      input.value = formatter.format(trimmed);
    } else {
      input.value = value;
    }
  }
  roundedInputs.forEach(function(input) {
    input.addEventListener('focus', function() {
      if (input.readOnly || input.dataset.kgInvalid === 'true') return;
      var value = state[input.dataset.key];
      var kilograms = shiftMeasurementDecimal(value === null || value === undefined ? '' : value, 3);
      if (kilograms === null) {
        input.dataset.kgInvalid = 'true';
        input.setAttribute('aria-invalid', 'true');
        input.setCustomValidity('Enter a valid kilogram value.');
        showToast('This saved value is invalid. Enter the value in kilograms.', 'red');
        return;
      }
      input.value = kilograms;
    });
    input.addEventListener('blur', function() {
      if (input.dataset.kgInvalid === 'true') {
        showToast('Enter a valid kilogram value before saving.', 'red');
        return;
      }
      displayRounded(input);
    });
  });
  var originalSyncInputsFromState = syncInputsFromState;
  syncInputsFromState = function() {
    originalSyncInputsFromState();
    roundedInputs.forEach(displayRounded);
  };
  roundedInputs.forEach(displayRounded);

  main.querySelectorAll('.panel-footer button[id$="-paste-btn"]').forEach(function(button) {
    button.textContent = 'Upload';
  });
  main.querySelectorAll('.panel-footer button[id$="-save-btn"]').forEach(function(button) {
    button.textContent = 'Save';
  });
  main.querySelectorAll('.panel-footer button[id$="-import-pdf-btn"]').forEach(function(button) {
    button.textContent = 'Import';
    button.setAttribute('aria-label', 'Import PDF');
  });
  main.querySelectorAll('.panel-header h2, .panel-header h3').forEach(function(heading) {
    var panel = heading.closest('.textarea-panel-wrapper');
    var textarea = panel && panel.querySelector('textarea');
    if (textarea && !textarea.hasAttribute('aria-label') && !textarea.hasAttribute('aria-labelledby')) {
      textarea.setAttribute('aria-label', heading.textContent.trim());
    }
  });

  var originalSwitchToTab = switchToTab;
  switchToTab = function(id) {
    originalSwitchToTab(id);
    activeTab = id;
    var heading = document.querySelector('#tab-' + id + ' .panel-header h2, #tab-' + id + ' .panel-header h3');
    var item = items.find(function(button) { return button.getAttribute('data-tab') === id; });
    var label = item && item.querySelector('span');
    document.getElementById('preview-section-name').textContent = heading ? heading.textContent.trim() :
      (label ? label.textContent.trim() : id === 'arr-disruption-ppm' ? 'Arrival PPM' : 'Departure PPM');
    workspace.classList.add('preview-tab-open');
    if (id === 'pts-schedule' || window.matchMedia('(max-width: 600px)').matches) {
      main.scrollTo({ top: 0, behavior: 'instant' });
    }
    showingChoices = false;
    renderGrid();
  };

  function tile(label, icon, action, selected) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'preview-tile';
    if (selected) button.setAttribute('aria-current', 'page');
    var symbol = document.createElement('span');
    symbol.className = 'preview-icon';
    symbol.setAttribute('aria-hidden', 'true');
    if (icon) symbol.appendChild(icon.cloneNode(true));
    var title = document.createElement('span');
    title.textContent = label;
    button.appendChild(symbol);
    button.appendChild(title);
    button.addEventListener('click', action);
    return button;
  }
  function renderGrid() {
    grid.replaceChildren();
    document.getElementById('preview-back').hidden = !showingChoices;
    if (showingChoices) {
      var source = document.querySelector('#disruption-ppm-trigger svg');
      grid.appendChild(tile('Arrival', source, function() { switchToTab('arr-disruption-ppm'); }, activeTab === 'arr-disruption-ppm'));
      grid.appendChild(tile('Departure', source, function() { switchToTab('dep-disruption-ppm'); }, activeTab === 'dep-disruption-ppm'));
      return;
    }
    items.forEach(function(item) {
      var label = item.querySelector('span').textContent.trim();
      var isSubmenu = item.id === 'disruption-ppm-trigger';
      var button = tile(label, item.querySelector('svg'), function() {
        if (isSubmenu) {
          showingChoices = true;
          renderGrid();
        } else {
          switchToTab(item.getAttribute('data-tab'));
        }
      }, item.getAttribute('data-tab') === activeTab || (isSubmenu && (activeTab === 'arr-disruption-ppm' || activeTab === 'dep-disruption-ppm')));
      if (isSubmenu) {
        button.classList.add('preview-tile-submenu');
        button.setAttribute('aria-label', label + ', opens submenu');
      }
      grid.appendChild(button);
    });
  }
  document.getElementById('preview-back').addEventListener('click', function() {
    showingChoices = false;
    renderGrid();
  });
  document.getElementById('preview-mobile-back').addEventListener('click', function() {
    workspace.classList.remove('preview-tab-open');
    var selected = grid.querySelector('[aria-current="page"]');
    if (selected) selected.focus({ preventScroll: true });
  });
  document.querySelectorAll('.flight-info-dropdown').forEach(function(panel) {
    panel.addEventListener('click', function(event) {
      if (event.target.closest('a') && (activeTab !== 'pts' || !workspace.classList.contains('preview-tab-open'))) switchToTab('pts');
    }, true);
  });
  document.getElementById('preview-section-name').textContent = 'Flight Info';
  renderGrid();
  document.getElementById('app-shell').classList.add('navigation-ready');
}
