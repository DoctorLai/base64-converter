import { useState, useRef, useEffect } from 'react';
import {
  encodeToBase64,
  decodeFromBase64,
  isLikelyText,
  arrayBufferToBase64,
} from './functions';
import {
  t,
  DOCS_URL,
  getLanguageOptions,
  langFromPath,
  langUrl,
  resolveInitialLang,
  setPageLang,
} from './lang';
import pkg from '../package.json';

const LANGUAGE_OPTIONS = getLanguageOptions();

const byteLength = (text) => new TextEncoder().encode(text).length;

// localStorage throws when the browser blocks it. The app works without it.
const loadSetting = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const saveSetting = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not remembered for the next visit.
  }
};

// `prerenderLang` is only passed at build time, when renderPages.jsx renders a
// language's static page and there is no browser state to read.
export default function App({ prerenderLang }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [copiedField, setCopiedField] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    if (prerenderLang) return false;
    const saved = loadSetting('darkMode');
    return saved === 'true';
  });
  const [lang, setLang] = useState(
    () =>
      prerenderLang ??
      resolveInitialLang(
        langFromPath(location.pathname) ?? loadSetting('lang'),
        typeof navigator !== 'undefined' ? navigator.language : undefined
      )
  );

  const fileInputRef = useRef(null);
  const binaryOutputRef = useRef(null);
  const outputTypeRef = useRef(null);

  const tr = (key) => t(lang, key);

  useEffect(() => {
    saveSetting('darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    setPageLang(document, lang);
  }, [lang]);

  // Save only an explicit choice, so that opening a link to another language's
  // page does not replace it.
  const changeLang = (code) => {
    setLang(code);
    saveSetting('lang', code);
    history.replaceState(
      history.state,
      '',
      new URL(langUrl(code)).pathname + location.search + location.hash
    );
  };

  const encodeBase64 = () => {
    try {
      const encoded = encodeToBase64(unescape(encodeURIComponent(input)));
      setOutput(encoded);
      binaryOutputRef.current = null;
      outputTypeRef.current = null;
    } catch (error) {
      setOutput('Error encoding to Base64: ' + error.message);
      binaryOutputRef.current = null;
      outputTypeRef.current = null;
    }
  };

  const decodeBase64 = () => {
    try {
      // Decode the cleaned Base64 string
      const binaryStr = decodeFromBase64(input);
      if (typeof binaryStr !== 'string') {
        throw new Error('Decoded result is not a string');
      }
      const bytes = Uint8Array.from(binaryStr, (c) => c.charCodeAt(0));
      const decoded = new TextDecoder('utf-8').decode(bytes);
      setOutput(decoded);
      binaryOutputRef.current = bytes;

      if (isLikelyText(decoded)) {
        outputTypeRef.current = 'text';
      } else {
        outputTypeRef.current = 'binary';
      }
    } catch (error) {
      // Output specific error message for debugging
      console.error('Decoding Error:', error);
      setOutput('Error decoding Base64: ' + error.message);
      binaryOutputRef.current = null;
      outputTypeRef.current = null;
    }
  };

  const handleLoadFile = () => {
    fileInputRef.current.click();
  };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Otherwise choosing the same file again would not fire a change event.
    e.target.value = '';

    const reader = new FileReader();

    if (file.name.endsWith('.b64')) {
      // Read .b64 file as text
      reader.onload = (event) => {
        const base64 = event.target.result.trim();
        setInput(base64);

        try {
          const decoded = decodeFromBase64(base64);
          const binary = Uint8Array.from(decoded, (c) => c.charCodeAt(0));
          binaryOutputRef.current = binary;
          outputTypeRef.current = isLikelyText(decoded) ? 'text' : 'binary';
          setOutput(new TextDecoder('utf-8').decode(binary));
        } catch {
          setOutput('Error decoding .b64 file.');
          binaryOutputRef.current = null;
          outputTypeRef.current = null;
        }
      };
      reader.readAsText(file);
    } else {
      // Read any other file as binary and encode it to Base64
      reader.onload = (event) => {
        const buffer = event.target.result;
        const base64 = arrayBufferToBase64(buffer);
        setInput('');
        setOutput(base64);
        binaryOutputRef.current = null;
        outputTypeRef.current = null;
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleSaveFile = () => {
    let filename = 'output';
    let blob;

    if (outputTypeRef.current === 'text') {
      // Save decoded text as .txt
      blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
      filename += '.txt';
    } else if (outputTypeRef.current === 'binary') {
      // Save decoded binary as .bin
      blob = new Blob([binaryOutputRef.current], {
        type: 'application/octet-stream',
      });
      filename += '.bin';
    } // else decode output field as .b64
    else {
      // Save Base64-encoded output as .b64
      blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
      filename += '.b64';
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const copyToClipboard = async (text, field) => {
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedField(field);
      setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 1500);
    } catch {
      setCopiedField(null);
    }
  };

  const clearFields = () => {
    setInput('');
    setOutput('');
    setCopiedField(null);
    binaryOutputRef.current = null;
    outputTypeRef.current = null;
  };

  const handleInputKeyDown = (e) => {
    // Shift+Tab still moves focus, so keyboard users can leave the box.
    if (e.key !== 'Tab' || e.shiftKey) return;
    e.preventDefault();
    const target = e.target;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    setInput(input.slice(0, start) + '\t' + input.slice(end));
    requestAnimationFrame(() => {
      target.selectionStart = target.selectionEnd = start + 1;
    });
  };

  return (
    <div className={`container ${darkMode ? 'dark' : 'light'}`}>
      <main>
        <div className='top-bar'>
          <h1>{`🔐 ${tr('title')}`}</h1>
          <label className='language-picker'>
            <span aria-hidden='true'>🌐</span>
            <select
              className='language-select'
              aria-label={tr('language')}
              value={lang}
              onChange={(e) => changeLang(e.target.value)}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className='button-row'>
          <button onClick={encodeBase64}>→ {tr('encode')}</button>
          <button onClick={decodeBase64}>← {tr('decode')}</button>
          <button onClick={handleLoadFile}>📂 {tr('loadFile')}</button>
          <button onClick={handleSaveFile}>💾 {tr('saveFile')}</button>
          <button onClick={toggleDarkMode}>
            {darkMode ? `🌞 ${tr('lightMode')}` : `🌙 ${tr('darkMode')}`}
          </button>
          <button onClick={clearFields}>🧹 {tr('clear')}</button>
        </div>

        <div className='input-row'>
          <textarea
            className={`textarea ${darkMode ? 'dark' : 'light'}`}
            placeholder={tr('inputPlaceholder')}
            aria-label={tr('inputLabel')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
          />
          <button
            className='copy-button'
            aria-label={
              copiedField === 'input'
                ? tr('copied')
                : `${tr('copy')} ${tr('inputLabel')}`
            }
            onClick={() => copyToClipboard(input, 'input')}
            disabled={!input}
          >
            📋 {copiedField === 'input' ? tr('copied') : tr('copy')}
          </button>
        </div>
        <div className='counts' data-testid='input-count'>
          {input.length} {tr('characters')} · {byteLength(input)} {tr('bytes')}
        </div>

        <div className='output-row'>
          <textarea
            className={`textarea ${darkMode ? 'dark' : 'light'}`}
            placeholder={tr('outputPlaceholder')}
            aria-label={tr('outputLabel')}
            value={output}
            readOnly
          />
          <button
            className='copy-button'
            aria-label={
              copiedField === 'output'
                ? tr('copied')
                : `${tr('copy')} ${tr('outputLabel')}`
            }
            onClick={() => copyToClipboard(output, 'output')}
            disabled={!output}
          >
            📋 {copiedField === 'output' ? tr('copied') : tr('copy')}
          </button>
        </div>
        <div className='counts' data-testid='output-count'>
          {output.length} {tr('characters')} · {byteLength(output)}{' '}
          {tr('bytes')}
        </div>

        <input
          type='file'
          accept='*'
          aria-label={tr('loadFile')}
          className='hidden-file-input'
          ref={fileInputRef}
          onChange={onFileChange}
        />
      </main>

      <footer>
        <p>
          Made with ❤️ by{' '}
          <a
            href='https://github.com/doctorlai'
            target='_blank'
            rel='noopener noreferrer'
          >
            @justyy
          </a>
        </p>
        <p>
          If you found this useful, consider buying me a{' '}
          <a
            href='https://buymeacoffee.com/y0btg5r'
            target='_blank'
            rel='noopener noreferrer'
          >
            coffee
          </a>{' '}
          ☕
        </p>
        <p>
          Open Source on{' '}
          <a
            href='https://github.com/DoctorLai/base64-converter'
            target='_blank'
            rel='noopener noreferrer'
          >
            GitHub
          </a>
        </p>
        <p>
          Alternatively:{' '}
          <a
            href='https://rot47.net/base64encoder.html'
            target='_blank'
            rel='noopener noreferrer'
          >
            Base64 Encoder/Decoder
          </a>
        </p>
        <p>
          <a
            href={new URL(DOCS_URL).pathname}
            target='_blank'
            rel='noopener noreferrer'
          >
            Tutorial
          </a>
        </p>
        <p>
          <a
            href='https://github.com/DoctorLai/base64-converter/blob/main/PRIVACY.md'
            target='_blank'
            rel='noopener noreferrer'
          >
            Privacy Policy
          </a>
        </p>
        <p className='app-version' data-testid='app-version'>
          v{pkg.version}
        </p>
      </footer>
    </div>
  );
}
