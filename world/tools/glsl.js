// Shaders are written in GLSL (short, readable) and turned into three.js node code (TSL) while
// building, so that the same shader runs on WebGPU and, as the fallback, on WebGL 2.
//
//   #import noise, fbm from ./common.glsl      functions of another shader file, or of a .js file
//   W.time                                     names that start with a capital come from #import too
//
// Everything a file declares can be imported from JavaScript:  import { seaColor } from './sea.glsl'
// No out/inout parameters, no structs, no preprocessor: the converter cannot do those.
import Transpiler from 'three/examples/jsm/transpiler/Transpiler.js';
import GLSLDecoder from 'three/examples/jsm/transpiler/GLSLDecoder.js';
import TSLEncoder from 'three/examples/jsm/transpiler/TSLEncoder.js';

class Encoder extends TSLEncoder {
  // `vec3 a = b; a += 1.0;` must not change b: a variable that is written to later gets its own copy
  emitVariables(node, isRoot = true) {
    if (node.value && node.linker && node.linker.assignments.length > 0) node.needsToVar = true;
    return super.emitVariables(node, isRoot);
  }

  // `-2.5 * x` came out as `- 2.5.mul( x )`
  emitExpression(node, output) {
    if (node.isUnary && node.type === '-' && node.expression.isNumber && node.expression.type === 'float') {
      this.addImport('float');
      return `float( - ${node.expression.value} )`;
    }
    return super.emitExpression(node, output);
  }
}

export function toTSL(source, id = '') {
  const imports = [];
  const body = source.replace(/^[ \t]*#import\s+([^\n]+?)\s+from\s+(\S+)[ \t]*$/gm, (_, names, from) => {
    imports.push(`import { ${names} } from '${from.replace(/['";]/g, '')}';`);
    return '';
  });
  let code;
  try {
    code = new Transpiler(new GLSLDecoder(), new Encoder()).parse(body);
  } catch (e) {
    throw new Error(`${id}: ${e.message}`);
  }
  return code.replace("from 'three/tsl';", `from 'three/tsl';\n${imports.join('\n')}`);
}

export default function glsl() {
  return {
    name: 'glsl-to-tsl',
    enforce: 'pre',
    transform(source, id) {
      if (!id.split('?')[0].endsWith('.glsl')) return null;
      return { code: toTSL(source, id), map: null };
    },
  };
}
