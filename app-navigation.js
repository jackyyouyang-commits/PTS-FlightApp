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

  var roundedKeys = ['dep_pre_fuel', 'dep_total_fuel', 'dep_actual_fuel', 'dep_mzfw', 'dep_ezfw', 'dep_azfw'];
  var roundedInputs = roundedKeys.map(function(key) { return document.getElementById('f-' + key); });
  var formatter = new Intl.NumberFormat('en-US', { useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function showExact(input, value) {
    input.nextElementSibling.textContent = value === '' ? '' : 'Exact: ' + value + ' t';
  }
  function displayRounded(input) {
    var raw = state[input.dataset.key];
    var value = raw === null || raw === undefined ? '' : String(raw);
    var trimmed = value.trim();
    var number = Number(trimmed);
    if (document.activeElement !== input && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed) &&
        Number.isFinite(number) && Number.isSafeInteger(Math.trunc(number))) {
      input.value = formatter.format(trimmed);
    } else {
      input.value = value;
    }
    showExact(input, value);
  }
  roundedInputs.forEach(function(input) {
    var exact = document.createElement('span');
    exact.className = 'measurement-exact';
    exact.id = input.id + '-exact';
    input.insertAdjacentElement('afterend', exact);
    var describedBy = input.getAttribute('aria-describedby');
    input.setAttribute('aria-describedby', describedBy ? describedBy + ' ' + exact.id : exact.id);
    input.addEventListener('focus', function() { displayRounded(input); });
    input.addEventListener('blur', function() { displayRounded(input); });
    input.addEventListener('input', function() { showExact(input, input.value); });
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
    if (window.matchMedia('(max-width: 600px)').matches) main.scrollTop = 0;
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
      grid.appendChild(tile('Arrival PPM', source, function() { switchToTab('arr-disruption-ppm'); }, activeTab === 'arr-disruption-ppm'));
      grid.appendChild(tile('Departure PPM', source, function() { switchToTab('dep-disruption-ppm'); }, activeTab === 'dep-disruption-ppm'));
      return;
    }
    items.forEach(function(item) {
      var label = item.querySelector('span').textContent.trim();
      grid.appendChild(tile(label, item.querySelector('svg'), function() {
        if (item.id === 'disruption-ppm-trigger') {
          showingChoices = true;
          renderGrid();
        } else {
          switchToTab(item.getAttribute('data-tab'));
        }
      }, item.getAttribute('data-tab') === activeTab || (item.id === 'disruption-ppm-trigger' && (activeTab === 'arr-disruption-ppm' || activeTab === 'dep-disruption-ppm'))));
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
