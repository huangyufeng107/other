(() => {
  const read = (key, fallback) => {try {const value=JSON.parse(localStorage.getItem(key));return value ?? fallback;} catch {return fallback;}};
  const save = (key,value) => {try {localStorage.setItem(key,JSON.stringify(value));} catch {}};
  function exportCsv(filename,headers,rows) {
    if (!rows.length) return false;
    const cell = value => {
      let text=String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text) || /^\d{11,}$/.test(text)) text="'"+text;
      return '"'+text.replaceAll('"','""')+'"';
    };
    const csv='\uFEFF'+[headers,...rows].map(row=>row.map(cell).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');link.href=url;link.download=filename+'.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);return true;
  }
  window.assignmentListUtils={read,save,exportCsv};
})();
