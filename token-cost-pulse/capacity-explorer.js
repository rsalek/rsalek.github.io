(() => {
  const controls = document.getElementById('capacity-controls');
  if (!controls) return;
  const workload = document.getElementById('workload-growth');
  const productivity = document.getElementById('productivity-gain');
  const format = number => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(number) + '×';
  function update() {
    document.getElementById('workload-value').value = format(Number(workload.value));
    document.getElementById('productivity-value').value = format(Number(productivity.value));
    document.getElementById('capacity-result').value = format(Number(workload.value) / Number(productivity.value));
  }
  workload.addEventListener('input', update);
  productivity.addEventListener('input', update);
  update();
  controls.hidden = false;
})();
