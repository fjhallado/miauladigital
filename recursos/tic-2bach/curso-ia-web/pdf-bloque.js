'use strict';

const createCourseBlockPdf = (() => {
  const vendor = new URL('vendor/', document.currentScript.src);
  const regular = new URL('DejaVuSans.ttf', vendor).href;
  const bold = new URL('DejaVuSans-Bold.ttf', vendor).href;
  let loadingLibrary;

  function loadLibrary() {
    loadingLibrary ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('pdfmake-0.3.15.min.js', vendor).href;
      script.onload = () => resolve(window.pdfMake);
      script.onerror = () => {
        script.remove();
        reject(new Error('No se pudo cargar el generador de PDF'));
      };
      document.head.append(script);
    }).then(pdf => {
      pdf.setFonts({DejaVuSans: {normal: regular, bold}});
      pdf.setUrlAccessPolicy(url => url === regular || url === bold);
      return pdf;
    }).catch(error => {
      loadingLibrary = undefined;
      throw error;
    });
    return loadingLibrary;
  }

  return async ({number, title, criterion, practice, phase = 'Versión', versions, deliverable}) => {
    const pdf = await loadLibrary();
    const heading = 'Bloque ' + number + ' · ' + title;
    const sections = versions.flatMap((version, index) => [
      {text: phase + ' ' + (index + 1) + ' · ' + version.title, style: 'section', headlineLevel: 1},
      {text: (practice ? 'Archivo de evidencia · ' : 'Archivo de la conversación · ') + version.file, style: 'file'},
      ...version.fields.flatMap(([label, text]) => [{text: label, style: 'label'}, {text, style: 'answer'}])
    ]);
    if (deliverable) {
      sections.push({text: deliverable.title, style: 'section', headlineLevel: 1}, {text: deliverable.text, style: 'answer'});
      if (deliverable.link) sections.push({
        text: deliverable.link, link: deliverable.link, color: '#285e8b', decoration: 'underline'
      });
    }

    return pdf.createPdf({
      pageSize: 'A4',
      pageMargins: [46, 44, 46, 49],
      info: {title: heading + ' | Mi Aula Digital', subject: 'Diseña tu web profesional con IA'},
      defaultStyle: {font: 'DejaVuSans', fontSize: 10.5, color: '#18314a', lineHeight: 1.18},
      content: [
        {text: 'MI AULA DIGITAL · TIC', style: 'eyebrow'},
        {text: heading, style: 'title'},
        {text: 'Diseña tu web profesional con IA · Bitácora para entregar en Teams', style: 'subtitle'},
        ...sections,
        ...(criterion ? [{text: 'Criterio trabajado · ' + criterion, style: 'criterion'}] : [])
      ],
      styles: {
        eyebrow: {fontSize: 10, bold: true, color: '#285e8b', margin: [0, 0, 0, 5]},
        title: {fontSize: 23, bold: true, margin: [0, 0, 0, 4]},
        subtitle: {fontSize: 10, color: '#4a6179', margin: [0, 0, 0, 15]},
        section: {fontSize: 15, bold: true, color: '#285e8b', margin: [0, 13, 0, 4]},
        file: {fontSize: 9, color: '#4a6179', margin: [0, 0, 0, 5]},
        label: {bold: true, margin: [0, 5, 0, 2]},
        answer: {margin: [0, 0, 0, 4], preserveLeadingSpaces: true},
        criterion: {fontSize: 9, color: '#285e8b', alignment: 'right', margin: [0, 13, 0, 0]}
      },
      pageBreakBefore: (current, nodes) => current.headlineLevel === 1 && !nodes.getFollowingNodesOnPage().length,
      footer: (page, pages) => ({
        text: 'Mi Aula Digital · ' + page + ' / ' + pages, alignment: 'right', color: '#4a6179',
        fontSize: 9, margin: [46, 11, 46, 0]
      })
    }).getBlob();
  };
})();
