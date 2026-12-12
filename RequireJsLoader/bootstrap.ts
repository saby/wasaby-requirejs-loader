import { getModuleUrl, getResourceUrl } from 'RequireJsLoader/conduct';
import { IPatchedWindow } from 'RequireJsLoader/wasaby';
import type { preDefine, preRequire } from 'RequireJsLoader/requireTypes';

type requirePart = 'contents' | 'require';

interface IGlobalEnvRequire extends IPatchedWindow {
    loadedRequire: Set<requirePart>;
    requireLoadingTimeout: number;
    showErrorConfirm: boolean;
}

interface IScriptInfo {
    src: string;
    onload?: string;
    onerror?: string;
    id?: string;
    fetchpriority?: string;
}

function onLoadRequirePart(name: requirePart) {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;
    const REQUIRE_PARTS: requirePart[] = ['contents', 'require'];

    globalEnv.loadedRequire.add(name);

    for (const part of REQUIRE_PARTS) {
        if (!globalEnv.loadedRequire.has(part)) {
            return;
        }
    }

    clearTimeout(globalEnv.requireLoadingTimeout);
    globalEnv.initRequire?.();
}

function onErrorRequire() {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;

    if (globalEnv.requirejs.ready) {
        return;
    }

    clearTimeout(globalEnv.requireLoadingTimeout);

    if (globalEnv.showErrorConfirm) {
        return;
    }

    globalEnv.showErrorConfirm = true;

    const confirmed = confirm(
        `Возникла ошибка загрузки базового ресурса.\n\n Попробуйте перезагрузить страницу вручную или нажмите «ОК» для автоматической перезагрузки.`
    );

    if (confirmed) {
        window.location.reload();
    }
}

function preDefine(...argsDefine: preDefine): void {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;

    globalEnv.preDefineModules?.add([
        argsDefine,
        (document.currentScript as HTMLScriptElement)?.src,
    ]);
}

function preRequire(...argsRequire: preRequire): void {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;

    globalEnv.preRequiredModules?.add(argsRequire);
}

function preDefineFeature(...argsRequire: preDefine): void {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;

    globalEnv.preRequiredFeatures?.add(argsRequire);
}

function registerError(event: ErrorEvent) {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;

    globalEnv.preRegistryErrors?.add(event);
}

function onloadScript(script: HTMLScriptElement): void {
    // @ts-ignore
    const globalEnv: IGlobalEnvRequire = globalThis;

    globalEnv.loadedScriptsFromBlock?.push(script);
}

export const registryErrorScript = `
globalThis.preRegistryErrors = new Set();
globalThis.onErrorRequireRegistry = ${registerError.toString()};
window.addEventListener('error', globalThis.onErrorRequireRegistry, true);
`;

export const registryOnLoadScript = `
globalThis.loadedScriptsFromBlock = [];
globalThis.resourcesBlock = new Map();
globalThis.callbacksForResourcesBlock = new Map();
globalThis.ols = ${onloadScript.toString()};
`;

export const initializationScript = `
globalThis.preDefineModules = new Set();
globalThis.preRequiredFeatures = new Set();
globalThis.preRequiredModules = new Set();
globalThis.loadedRequire = new Set();
globalThis.define = ${preDefine.toString()};
globalThis.define.amd = true;
globalThis.defineFeature = ${preDefineFeature.toString()};
globalThis.require = window.requirejs = ${preRequire.toString()};
globalThis.requirejs.isNewRequire = true;
globalThis.requireLoadingTimeout = setTimeout(() => {
    onErrorRequire(document.getElementById('WebRequire'));
}, 15000);
globalThis.showErrorConfirm = false;
globalThis.onLoadRequirePart = ${onLoadRequirePart.toString()};
globalThis.onErrorRequire = ${onErrorRequire.toString()};
`;

export const initScript = `
${registryErrorScript}
${initializationScript}
`;

export function getScripts(): IScriptInfo[] {
    return [
        {
            // при сборке html.tmpl нужно принудительно передавать версию, иначе contents будет без
            // версии и в десктопных приложениях не будет работать обновление из-за закешированного
            // contents. getModuleUrl. Корневой запрос за роутером работает, поскольку Router использует
            // UI/Utils:getResourceUrl, где также принудительно передаётся version
            src: getResourceUrl('contents.js', undefined, false, undefined, true),
            onload: `onLoadRequirePart('contents')`,
            onerror: 'onErrorRequire()',
            fetchpriority: 'high',
            id: 'contents',
        },
        {
            src: getModuleUrl('RequireJsLoader/third-party/WebRequire'),
            id: 'WebRequire',
            onload: `onLoadRequirePart('require')`,
            onerror: 'onErrorRequire()',
            fetchpriority: 'high',
        },
    ];
}
