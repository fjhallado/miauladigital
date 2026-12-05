// Los servicios del aula se comparten solo desde la web publicada.
window.MAD_CONTROL_API = ['www.miauladigital.es', 'miauladigital.es'].includes(location.hostname)
  ? 'https://mi-aula-digital-control-profesor.fjhallado-15b.workers.dev'
  : '';
