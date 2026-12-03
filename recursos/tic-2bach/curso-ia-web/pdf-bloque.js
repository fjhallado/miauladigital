'use strict';

const createCoursePdf = (() => {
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

  function blockSections(block, title) {
    const sections = block.versions.flatMap(version => [
      {text: version.title, style: 'section', headlineLevel: 1},
      ...version.fields.flatMap(([label, text]) => [{text: label, style: 'label'}, {text: text || '—', style: 'answer'}])
    ]);
    if (block.deliverable) {
      const {title, text, link} = block.deliverable;
      sections.push({text: title, style: 'section', headlineLevel: 1});
      if (text) sections.push({text, style: 'answer'});
      if (link) sections.push({
        text: link, link, color: '#285e8b', decoration: 'underline'
      });
    }
    if (block.title !== title) sections.unshift({text: block.title, style: 'block', headlineLevel: 1});
    if (block.criterion) sections.push({text: 'Criterio trabajado · ' + block.criterion, style: 'criterion'});
    return sections;
  }

  return async ({title, student, blocks = [], prompt = ''}) => {
    const pdf = await loadLibrary();
    return pdf.createPdf({
      pageSize: 'A4',
      pageMargins: [46, 44, 46, 49],
      info: {title: title + ' | Mi Aula Digital', author: student, subject: 'Diseña tu web profesional con IA'},
      defaultStyle: {font: 'DejaVuSans', fontSize: 10.5, color: '#18314a', lineHeight: 1.18},
      content: [
        {text: 'MI AULA DIGITAL · TIC', style: 'eyebrow'},
        {text: title, style: 'title'},
        {text: student, style: 'student'},
        {text: 'Diseña tu web profesional con IA · Entrega para Teams', style: 'subtitle'},
        ...blocks.flatMap(block => blockSections(block, title)),
        ...(prompt ? [{text: prompt, style: 'answer'}] : [])
      ],
      styles: {
        eyebrow: {fontSize: 10, bold: true, color: '#285e8b', margin: [0, 0, 0, 5]},
        title: {fontSize: 23, bold: true, margin: [0, 0, 0, 4]},
        student: {fontSize: 13, bold: true, margin: [0, 2, 0, 5]},
        subtitle: {fontSize: 10, color: '#4a6179', margin: [0, 0, 0, 15]},
        block: {fontSize: 18, bold: true, margin: [0, 16, 0, 4]},
        section: {fontSize: 15, bold: true, color: '#285e8b', margin: [0, 13, 0, 4]},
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
