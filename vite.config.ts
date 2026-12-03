import { defineConfig } from 'vite';
import { assessmentBank, assessmentBankVersion } from './src/data/assessmentBank.ts';

export default defineConfig({
  plugins: [{
    name: 'jelajah-lan-bank',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type:'asset', fileName:'.lan-catalog.json', source:JSON.stringify({
        version:assessmentBankVersion,
        items:Object.fromEntries(Object.entries(assessmentBank).map(([id, spec])=>[id,{
          title:spec.title, concept:spec.concept, data:spec.data, problem:spec.problem,
        }])),
      }) });
    },
  }],
  build: { rolldownOptions: { input: { game: 'index.html', character: 'character.html' } } },
});
