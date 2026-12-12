//# allFunctionsCalledOnLoad
(function () {
    'use strict';

    /**
     * Функционал для работы ошибок от Require-а
     * @author Кудрявцев И.С.
     */
    /**
     * Класс для ошибки от Require
     */
    class RequireError extends Error {
        constructor(message, options) {
            super(message);
            this.requireError = true;
            if (options?.cause) {
                const cause = options.cause;
                // Не используем нативны cause осознано, клеим причину в текст сами,
                // потому что в каких-то браузерах он не выводиться вообще и мы теряем причину,
                // в каких то выводиться и возникает дубирование текста в ошибке.
                this.origin = cause;
                this.message = `${this.message}\nCaused by: ${cause.message} \nStack: ${cause.stack}`;
            }
            this.type = options.type;
        }
        /**
         * Проверка что это ошибка от Require
         * @param err Проверяемая ошибка
         */
        static isRequireError(err) {
            // Не убирать явную проверку на true, отвалятся юниты из-за .ccs.json,
            // они там прокси возвращают, который просто имя запращиваемого поля вернёт.
            return err?.requireError === true;
        }
    }

    // @ts-ignore
    const globalEnv$4 = globalThis;
    /**
     * Возвращает шардированый домен, если он есть
     */
    function getShardDomain() {
        return globalEnv$4.wsConfig.shardDomain || '';
    }

    const EMPTY_ARRAY$1 = [];
    function getAllStaticDomains() {
        // @ts-ignore
        const globalEnv = globalThis;
        if (Array.isArray(globalEnv.wsConfig.staticDomains)) {
            return globalEnv.wsConfig.staticDomains;
        }
        return globalEnv.wsConfig.staticDomains?.domains || EMPTY_ARRAY$1;
    }

    /**
     * Возвращает карту для резолвинга коротких имён модулей
     * @author Кудрявцев И.С.
     * @param reactVersion Версия реакта
     */
    function getModuleResolution(reactVersion) {
        const reactRoot = 'React/third-party';
        const cdnName = 'cdn/';
        const useExternalNameSpace = `use-sync-external-store/use-sync-external-store`;
        const map = {
            tslib: 'Typescript/tslib',
            text: 'RequireJsLoader/plugins/text',
            'native-css': 'RequireJsLoader/plugins/native-css',
            // TODO Юзает биллинг, убрать не можем.
            bootup: 'WS.Core/res/js/bootup',
            'bootup-min': 'WS.Core/res/js/bootup-min',
            'old-bootup': 'WS.Core/res/js/old-bootup',
            // React
            react: `${reactRoot}/v${reactVersion}/react/react`,
            'react/jsx-dev-runtime': `${reactRoot}/v${reactVersion}/react/jsx-dev-runtime/react-jsx-dev-runtime`,
            'react/jsx-runtime': `${reactRoot}/v${reactVersion}/react/jsx-runtime/react-jsx-runtime`,
            'react/react-server': `${reactRoot}/v${reactVersion}/react/react-server`,
            'react-compiler-runtime': `${reactRoot}/v${reactVersion}/react/react-compiler-runtime`,
            // React DOM
            'react-dom': `${reactRoot}/v${reactVersion}/react-dom/react-dom`,
            'react-dom/client': `${reactRoot}/v${reactVersion}/react-dom/client/react-dom-client`,
            'react-dom/server': `${reactRoot}/v${reactVersion}/react-dom/server/react-dom-server-legacy.browser`,
            'react-dom/test-utils': `${reactRoot}/v${reactVersion}/react-dom/test-utils/react-dom-test-utils`,
            'react-dom/testing': 'v17/react-dom/testing/react-dom-testing',
            'react-dom/profiling': `${reactRoot}/v${reactVersion}/react-dom/react-dom-profiling`,
            // React Test Renderer
            'react-test-renderer': 'v17/react-test-renderer/react-test-renderer',
            // React Reconciler
            'react-reconciler': `${reactRoot}/v${reactVersion}/react-reconciler/react-reconciler`,
            // React Is, Cache, Refresh, Server
            'react-is': `${reactRoot}/v${reactVersion}/react-is/react-is`,
            'react-cache': `${reactRoot}/v${reactVersion}/react-cache/react-cache`,
            'react-refresh/babel': `${reactRoot}/v19/react-refresh/react-refresh-babel`,
            'react-refresh/runtime': `${reactRoot}/v${reactVersion}/react-refresh/react-refresh-runtime`,
            'react-server': `${reactRoot}/v${reactVersion}/react-server/react-server`,
            // Scheduler
            'scheduler-react': `${reactRoot}/v${reactVersion}/scheduler/scheduler`,
            'scheduler-react/unstable_mock': `${reactRoot}/v${reactVersion}/scheduler/scheduler-unstable_mock`,
            'scheduler-react/unstable_post_task': `${reactRoot}/v${reactVersion}/scheduler/scheduler-unstable_post_task`,
            'scheduler-react/native': 'v19/scheduler/scheduler.native',
            scheduler: `${reactRoot}/v${reactVersion}/scheduler/scheduler`,
            'scheduler/unstable_mock': `${reactRoot}/v${reactVersion}/scheduler/scheduler-unstable_mock`,
            'scheduler/unstable_post_task': `${reactRoot}/v${reactVersion}/scheduler/scheduler-unstable_post_task`,
            'scheduler/native': 'v19/scheduler/scheduler.native',
            // use-subscription, use-sync-external-store
            'use-subscription': `${reactRoot}/v${reactVersion}/use-subscription/use-subscription`,
            'use-sync-external-store': `${reactRoot}/v${reactVersion}/${useExternalNameSpace}`,
            'use-sync-external-store/shim': `${reactRoot}/v${reactVersion}/${useExternalNameSpace}-shim`,
            'use-sync-external-store/shim/with-selector': `${reactRoot}/v${reactVersion}/${useExternalNameSpace}-shim-with-selector`,
            'use-sync-external-store/with-selector': `${reactRoot}/v${reactVersion}/${useExternalNameSpace}-with-selector`,
            'use-sync-external-store/shim/index.native': `${reactRoot}/v${reactVersion}/${useExternalNameSpace}-shim.native`,
            clsx: 'Clsx/third-party/clsx',
            // pixi libraries
            pixi: `${cdnName}PixiJS/6.5.10-p3/pixi.min.js`,
            'pixi-react': `${cdnName}PixiReact/6.8.0-p2/pixi-react.min.js`,
            pixi8: `${cdnName}PixiJS/8.18.1-p2/pixi.min.js`,
            'pixi-react7': `${cdnName}PixiReact/7.1.3-p1/pixi-react.min.js`,
            'pixi-react8': `${cdnName}PixiReact/8.0.4-p3/pixi-react.min.js`,
            // jQuery must die
            jquery: `${cdnName}JQuery/jquery/3.3.1/jquery-min.js`,
        };
        const result = new Map();
        for (const [defineName, path] of Object.entries(map)) {
            result.set(defineName, [path.split('/')[0], path]);
        }
        return result;
    }

    const DEFAULT_ES_VERSION = 2022;
    const MINIFIED_FIELDS = [
        'buildnumber',
        'dict',
        'features',
        'hasBundles',
        'hasTailwind',
        'cssDict',
        'b',
        'd',
        'f',
        'p',
        't',
        'cd',
    ];
    let supportedLangWithoutRu = [];
    class Contents {
        constructor(contents = {}) {
            this.version = contents.buildnumber || '99.999-1';
            this.ESVersion = contents.ESVersion || DEFAULT_ES_VERSION;
            this.buildMode = contents.buildMode || 'debug';
            this.supportedLanguage = Object.freeze(Object.keys(contents.availableLanguage || {}));
            this.packedFilesRemoved = contents.packedFilesRemoved || false;
            this.htmlNames = contents.htmlNames || {};
            this.defaultLanguage = contents.defaultLanguage || 'ru';
            const langWithoutRu = [];
            for (const codeLang of this.supportedLanguage) {
                if (codeLang === 'ru') {
                    continue;
                }
                langWithoutRu.push(codeLang);
            }
            supportedLangWithoutRu = Object.freeze(langWithoutRu);
            this.modules = this.normalizeModules(contents.modules);
            // TODO совместимстость удалить в 27.2100
            this.buildnumber = this.version;
            this.availableLanguage = contents.availableLanguage || {};
        }
        normalizeModules(modules = {}) {
            const result = {};
            for (const [name, module] of Object.entries(modules)) {
                const info = {};
                for (const [nameField, value] of Object.entries(module)) {
                    if (MINIFIED_FIELDS.includes(nameField)) {
                        continue;
                    }
                    //@ts-ignore
                    info[nameField] = value;
                }
                const version = module.b || module.buildnumber;
                if (version) {
                    info.buildnumber = version;
                }
                const hasBundles = module.p || module.hasBundles;
                if (hasBundles !== undefined) {
                    info.hasBundles = Boolean(hasBundles);
                }
                const hasTailwind = module.t || module.hasTailwind;
                if (hasTailwind !== undefined) {
                    info.hasTailwind = Boolean(hasTailwind);
                }
                const cssDict = module.cd || module.cssDict;
                if (cssDict !== undefined) {
                    info.cssDict = cssDict;
                }
                const dict = module.d === undefined ? module.dict : module.d;
                if (dict !== undefined) {
                    if (dict === 1) {
                        info.dict = this.supportedLanguage;
                    }
                    if (dict === 0) {
                        info.dict = supportedLangWithoutRu;
                    }
                    if (Array.isArray(dict)) {
                        info.dict = dict;
                    }
                }
                const features = module.f || module.features;
                if (features) {
                    const normalizedFeatures = {};
                    for (const [facade, implementation] of Object.entries(features)) {
                        let fullFacade;
                        let fullImpl;
                        if (facade.startsWith(name)) {
                            fullFacade = facade;
                            fullImpl = facade.replace(name, implementation);
                        }
                        else {
                            fullFacade = `${name}/${facade}`;
                            fullImpl = `${implementation}/${facade}`;
                        }
                        if (fullFacade !== fullImpl) {
                            normalizedFeatures[fullFacade] = fullImpl;
                        }
                    }
                    info.features = Object.freeze(normalizedFeatures);
                }
                result[name] = info;
            }
            return result;
        }
    }

    const EMPTY_ARRAY = [];
    const RETRIEVABLE_TYPES = ['object', 'function'];
    const IS_BROWSER = typeof window !== 'undefined';
    const EMPTY_FUNC = () => null;
    const MODIFICATOR_IS = 'is!';
    const MODIFICATOR_IS_BROWSER = '!browser?';
    const MODIFICATOR_IS_COMPATIBLE = '!compatibleLayer?';
    const MODIFICATOR_BROWSER = 'browser!';
    const MODIFICATOR_OPTIONAL = 'optional!';
    const PLUGIN_SEPARATOR = '!';
    const CHAIN_SEPARATOR = ':';
    const SLASH = '/';
    const REG_EXP_EXT = /(.min)?(.css|.js)$/;
    const WML_PLUGIN = 'wml!';
    const NEW_WML_EXT = '.wml';
    const TMPL_PLUGIN = 'tmpl!';
    const NEW_TMPL_EXT = '.tmpl';
    // TODO совместимость для define wml! и tmpl!, убрать в 27.3100.
    function transformOldWmlToNew(defineName) {
        if (defineName.startsWith(WML_PLUGIN)) {
            return `${defineName.replace(WML_PLUGIN, '')}${NEW_WML_EXT}`;
        }
        if (defineName.startsWith(TMPL_PLUGIN)) {
            return `${defineName.replace(TMPL_PLUGIN, '')}${NEW_TMPL_EXT}`;
        }
        return defineName;
    }
    const DEFAULT_REACT_VERSION = 19;
    const ALIAS_MAP = new Map(Object.entries({
        WS: ['WS.Core', 'WS.Core'],
        Core: ['WS.Core', 'WS.Core/core'],
        Lib: ['WS.Core', 'WS.Core/lib'],
        Ext: ['WS.Core', 'WS.Core/lib/Ext'],
        Helpers: ['WS.Core', 'WS.Core/core/helpers'],
        Transport: ['WS.Core', 'WS.Core/transport'],
        Deprecated: ['WS.Deprecated', 'WS.Deprecated'],
    }));
    const EXTENSION_WITHOUT_MIN = new Set([
        'txt',
        'woff2',
        'webp',
        'jpg',
        'jpeg',
        'png',
        'svg',
        'xsl',
        'gif',
        'ico',
    ]);
    // @ts-ignore
    const globalEnv$3 = globalThis;
    function isRetrievableObject(obj) {
        return !!obj && RETRIEVABLE_TYPES.includes(typeof obj);
    }
    const NO_CACHE = Symbol('NO_CACHE');
    const DEFINE_MODULE = Symbol('DEFINE_MODULE');
    /**
     * Базовый класс require-а
     */
    class BaseRequire {
        constructor() {
            const contents = new Contents(globalEnv$3.contents);
            const wsConfig = globalEnv$3.wsConfig || {};
            globalEnv$3.contents = contents;
            this.modules = contents.modules || {};
            this.modulesResolution = getModuleResolution(this.modules.React?.version || DEFAULT_REACT_VERSION);
            this.buildMode = contents.buildMode || 'debug';
            this.templateExtension = 'js';
            this.cache = new Map();
            this.errorsCache = new Map();
            this.definedMap = new Map();
            this.listenerOnLoad = new Set();
            this.compatibleMode = false;
            this.currentModule = '';
            this.staticsRoot = wsConfig.resourceRoot || '/resources/';
            this.metaRoot = wsConfig.metaRoot || globalEnv$3.metaRoot || '';
            this.cdnRoot = wsConfig.cdnRoot || '/cdn/';
            this.defaultVersion = contents.buildnumber || '99.9999-1';
            this.defaultESVersion = contents.ESVersion || 0;
        }
        getNumberStaticDomain() {
            return 0;
        }
        getCurrentStaticsDomain() {
            const domain = getAllStaticDomains()[this.getNumberStaticDomain()];
            return domain ? `//${domain}` : '';
        }
        buildDebugModules(debugCookie) {
            if (this.buildMode === 'debug' || debugCookie === 'true') {
                return new Set(Object.keys(this.modules));
            }
            if (debugCookie && debugCookie !== 'false') {
                return new Set(debugCookie.split(',')).add('React');
            }
            return new Set();
        }
        getDebugModules() {
            return new Set();
        }
        isDebugModule(moduleName) {
            if (this.buildMode === 'debug') {
                return true;
            }
            const debugModules = this.getDebugModules();
            return debugModules.has(moduleName);
        }
        enableRtlDirection() {
            return false;
        }
        // 1) мы не можем использовать cdn-домены для svg. Svg <use> элементы имеют ограничения на кросс-доменные
        // запросы, допускается только same-origin
        // https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/use#usage_notes
        // есть решение данной проблемы через тег <feImage>
        // https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/use#usage_notes
        // но внедрить его пока не можем из-за того, что данная технология работает только начиная с
        // Chrome 118, Safari 17.2 и тд, данный костыль и переход сможем сделать после поднятия в Тензоре
        // минимально поддерживаемых версий браузеров
        // 3) we can't use domains for manifest.json requests because manifest uses relative urls
        // and with cdn-domain there will be cross domain request for this manifest, but cross domain
        buildUrl(filePath, extension) {
            const moduleName = this.getRootDir(filePath);
            if (moduleName === 'cdn') {
                const cdnFilePath = filePath.replace('cdn/', '');
                let staticDomain = '';
                if (extension !== 'svg' && !moduleName.endsWith('/manifest')) {
                    staticDomain = this.getCurrentStaticsDomain();
                }
                if (cdnFilePath.endsWith(extension)) {
                    return `${staticDomain}${this.cdnRoot}${cdnFilePath}`;
                }
                return `${staticDomain}${this.cdnRoot}${cdnFilePath}.${extension}`;
            }
            const moduleInfo = this.modules[moduleName];
            if (!moduleInfo) {
                const shardDomain = getShardDomain();
                if (this.buildMode === 'debug') {
                    return `${shardDomain}${this.metaRoot}${filePath}.${extension}?x_module=${this.defaultVersion}`;
                }
                return `${shardDomain}${this.metaRoot}${filePath}.min.${extension}?x_module=${this.defaultVersion}`;
            }
            const postfixForMinVersion = this.isDebugModule(moduleName) ? '' : '.min';
            const disableStaticDomain = moduleInfo.from_ps === 'true' || filePath.startsWith('RequireJsLoader/third-party/');
            const domain = disableStaticDomain ? '' : this.getCurrentStaticsDomain();
            const queryParams = `?x_module=${moduleInfo.buildnumber || this.defaultVersion}`;
            const root = moduleInfo.path
                ? moduleInfo.path.slice(0, moduleInfo.path.lastIndexOf('/') + 1)
                : this.staticsRoot;
            if (extension === 'svg') {
                return `${root}${filePath}.${extension}${queryParams}`;
            }
            if (EXTENSION_WITHOUT_MIN.has(extension)) {
                return `${domain}${root}${filePath}.${extension}${queryParams}`;
            }
            if (extension === 'css' && !filePath.endsWith('.rtl') && this.enableRtlDirection()) {
                return `${domain}${root}${filePath}.rtl${postfixForMinVersion}.${extension}${queryParams}`;
            }
            return `${domain}${root}${filePath}${postfixForMinVersion}.${extension}${queryParams}`;
        }
        define(name, deps, callback) {
            //@ts-ignore
            let defineName = name;
            let dependencies = deps;
            let callbackFn = callback;
            // Если модуль анонимный будем искать его по url.
            if (typeof name !== 'string') {
                defineName = this.detectAnonymousModule();
                dependencies = name;
                callbackFn = deps;
            }
            defineName = transformOldWmlToNew(defineName);
            if (this.cache.has(defineName) || this.definedMap.has(defineName)) {
                return;
            }
            if (typeof dependencies === 'function') {
                //@ts-ignore
                this.definedMap.set(defineName, [EMPTY_ARRAY, dependencies]);
            }
            else {
                //@ts-ignore
                this.definedMap.set(defineName, [dependencies, callbackFn || EMPTY_FUNC]);
            }
        }
        defineFeature(name, defaultDeps, defaultCallback) {
            const moduleName = this.getRootDir(name);
            const moduleInfo = this.modules[moduleName];
            if (!moduleInfo) {
                return this.define(name, defaultDeps, defaultCallback);
            }
            const featureName = moduleInfo.features?.[name];
            if (!featureName) {
                return this.define(name, defaultDeps, defaultCallback);
            }
            if (featureName.includes(SLASH)) {
                return this.define(name, [featureName], (result) => result);
            }
            if (featureName === moduleName) {
                return this.define(name, defaultDeps, defaultCallback);
            }
            const featureFullName = name.replace(moduleName, featureName);
            return this.define(name, [featureFullName], (result) => result);
        }
        detectAnonymousModule() {
            return '';
        }
        /**
         * Добавялет обрабтчик на события загрузки модуля
         * @param callback Функция обработчик
         */
        onLoadModule(callback) {
            this.listenerOnLoad.add(callback);
        }
        /**
         * Удаляет обрабтчик на события загрузки модуля
         * @param callback Функция обработчик
         */
        offLoadModule(callback) {
            this.listenerOnLoad.delete(callback);
        }
        defined(name) {
            if (name && typeof name === 'string') {
                // Проверим сначал кеш по имени, которое передали в require
                if (this.cache.has(name)) {
                    return true;
                }
                // Если запросили модуль с условиям, например, только для браузера и оно не прошло,
                // то можно отдать сразу null и не пытаться ничего грузить.
                if (!this.moduleNeedsLoaded(name)) {
                    this.cache.set(name, null);
                    return true;
                }
                // Проверяем нет ли в кеши модуля по имене, которое указано у него в define.
                if (this.cache.has(this.getDefineName(name))) {
                    return true;
                }
            }
            return false;
        }
        loaded(name) {
            if (name && typeof name === 'string') {
                const defineName = this.getDefineName(name);
                if (this.cache.has(defineName)) {
                    return true;
                }
                if (this.definedMap.has(defineName)) {
                    return true;
                }
            }
            return false;
        }
        undef(name) {
            const defineName = this.getDefineName(name);
            this.definedMap.delete(defineName);
            for (const nameModule of this.cache.keys()) {
                if (!nameModule.includes(defineName)) {
                    continue;
                }
                const defineNameCache = this.getDefineName(nameModule);
                if (defineNameCache === defineName) {
                    this.cache.delete(defineNameCache);
                }
            }
            for (const nameModule of this.errorsCache.keys()) {
                if (!nameModule.includes(defineName)) {
                    continue;
                }
                const defineNameCache = this.getDefineName(nameModule);
                if (defineNameCache === defineName) {
                    this.errorsCache.delete(defineNameCache);
                }
            }
        }
        /**
         * Резолвит относительную зависимость до полноценного имени модуля.
         * @param relName
         */
        getRelName(relName) {
            const result = this.currentModule.split(SLASH);
            const splitRelName = relName.split(SLASH);
            result.pop();
            for (const dirName of splitRelName) {
                if (dirName === '.') {
                    continue;
                }
                if (dirName === '..') {
                    result.pop();
                    continue;
                }
                result.push(dirName);
            }
            return result.join(SLASH);
        }
        /**
         * Приводит имя к нормальному виду.
         * @param name Имя модуля
         */
        normalizeName(name) {
            if (name[0] === '.' && this.currentModule) {
                return this.getRelName(name);
            }
            return name;
        }
        /**
         * Нужно ли грузить модуль
         * @param defineName Имя модуля
         */
        moduleNeedsLoaded(moduleName) {
            let result = true;
            if (moduleName.includes(MODIFICATOR_OPTIONAL)) {
                const defineName = this.getDefineName(moduleName);
                const rootDir = this.getRootDir(this.getModulePath(defineName));
                if (rootDir !== 'cdn') {
                    result = this.modules.hasOwnProperty(rootDir);
                    if (!result) {
                        return false;
                    }
                }
            }
            if (moduleName.includes(MODIFICATOR_BROWSER)) {
                return IS_BROWSER;
            }
            const start = moduleName.indexOf(MODIFICATOR_IS);
            if (start !== -1) {
                if (moduleName.includes(MODIFICATOR_IS_BROWSER, start)) {
                    return IS_BROWSER;
                }
                if (moduleName.includes(MODIFICATOR_IS_COMPATIBLE, start)) {
                    return this.compatibleMode;
                }
            }
            return true;
        }
        /**
         *
         * @param moduleName
         * @constructor
         */
        ignoreLoadError(moduleName) {
            return moduleName.includes(MODIFICATOR_OPTIONAL);
        }
        sliceByIndexes(moduleName, start, end) {
            if (end === -1) {
                if (start === 0) {
                    return moduleName;
                }
                return moduleName.slice(start);
            }
            return moduleName.slice(start, end);
        }
        /**
         *
         * @param moduleName
         */
        getDefineName(moduleName) {
            const start = this._getStartDefineName(moduleName);
            const defineName = this.sliceByIndexes(moduleName, start, moduleName.indexOf(CHAIN_SEPARATOR, start));
            return transformOldWmlToNew(defineName);
        }
        /**
         *
         * @param defineName
         */
        getModulePath(defineName) {
            const resolvedName = this.modulesResolution.get(defineName);
            if (resolvedName) {
                return resolvedName[1];
            }
            let start = defineName.indexOf(PLUGIN_SEPARATOR);
            start = start === -1 ? 0 : start + 1;
            if (defineName[start] === SLASH) {
                start++;
            }
            const path = this.sliceByIndexes(defineName, start, defineName.indexOf(CHAIN_SEPARATOR, start));
            const rootDir = this.getRootDir(path);
            const alias = ALIAS_MAP.get(rootDir);
            if (alias) {
                return path.replace(rootDir, alias[1]);
            }
            return path;
        }
        getRootDir(modulePath) {
            const rootIndex = modulePath.indexOf(SLASH);
            if (rootIndex === -1) {
                return modulePath;
            }
            return modulePath.slice(0, rootIndex);
        }
        getLoaderName(defineName) {
            const indexLoader = defineName.indexOf(PLUGIN_SEPARATOR);
            if (indexLoader === -1) {
                return 'js';
            }
            return defineName.slice(0, indexLoader);
        }
        getModulePathFromUrl(url) {
            const path = url.pathname;
            if (path.startsWith(this.cdnRoot)) {
                // в приложениях облака работает локальный cdn:
                // анонимный ресурс запрашивается через require(['/cdn/CodeMirror/...'])
                // а путь резолвится в /auth/localcdn/Codemirror/...
                // и чтобы в definedMap положить результат по запрашиваемому имени, нам нужно
                // поменять cdnRoot на дефолтный cdn
                if (this.cdnRoot !== '/cdn/') {
                    return path.replace(this.cdnRoot, '/cdn/');
                }
                return path;
            }
            return `${path.replace(this.staticsRoot, '').replace(REG_EXP_EXT, '')}`;
        }
        _getStartDefineName(moduleName) {
            const optionalIndex = moduleName.indexOf(MODIFICATOR_OPTIONAL);
            const isIndex = moduleName.indexOf(MODIFICATOR_IS);
            const browserIndex = moduleName.indexOf(MODIFICATOR_BROWSER);
            if (optionalIndex === -1 && isIndex === -1 && browserIndex === -1) {
                return 0;
            }
            if (optionalIndex > isIndex && optionalIndex > browserIndex) {
                return optionalIndex + MODIFICATOR_OPTIONAL.length;
            }
            if (browserIndex > isIndex) {
                return browserIndex + MODIFICATOR_BROWSER.length;
            }
            const isBrowserIndex = moduleName.indexOf(MODIFICATOR_IS_BROWSER, isIndex);
            if (isBrowserIndex !== -1) {
                return isBrowserIndex + MODIFICATOR_IS_BROWSER.length;
            }
            const isCompatibleIndex = moduleName.indexOf(MODIFICATOR_IS_COMPATIBLE, isIndex);
            if (isCompatibleIndex !== -1) {
                return isCompatibleIndex + MODIFICATOR_IS_COMPATIBLE.length;
            }
            return 0;
        }
        /**
         * Извлекает экспортируюмую сущность из модуля.
         * @param depsName Имена зависимостей.
         * @param depsValue Экспорты зависимостей
         */
        extractExports(depsName, depsValue) {
            const module = depsValue[depsName.indexOf('module')];
            const exports = depsValue[depsName.indexOf('exports')];
            if (exports) {
                if (module && Object.keys(exports).length === 0) {
                    // @ts-ignore
                    return module.exports;
                }
                return exports;
            }
            // TODO Сомвестимсоть со старым.
            //  В архи старых модулях юзат зависимость "module", которая возвращает в объект с полем export,
            //  в него и склыдвают, что должен возрвращать модуль.
            //  Поэтому придёться обработь сия кейс и забирать от туда результат.
            //  Чтобы откатазать от этого кейса надо все переписать на просто return
            if (module) {
                // @ts-ignore
                return module.exports;
            }
        }
        executeCallback(defineName, callback, depsExports, depsName) {
            let exports;
            // В этой точке конетекст может быть перебить зависимостями, поэтому выставялем его снова.
            // Внутри колбека могут вызывать синхроный require с относительным именем.
            this.currentModule = defineName;
            if (depsExports && depsName) {
                const innerExports = depsExports[depsName.indexOf('exports')];
                if (innerExports) {
                    exports = callback.apply(innerExports, depsExports);
                }
                else {
                    exports = callback(...depsExports);
                }
                if (!exports) {
                    exports = this.extractExports(depsName, depsExports);
                }
            }
            else {
                exports = callback();
            }
            // В этой точке конетекст может быть перебить зависимостями, поэтому выставялем его снова.
            // Внутри колбека могут вызывать синхроный require с относительным именем.
            this.currentModule = '';
            return exports;
        }
        /**
         * Резоливит промисс на require-инг модулей. Если есть ошибки, то режектит только первую.
         * @param results Список модулей.
         * @param errors Список ошибок.
         */
        firePromise(results, errors) {
            if (errors.size === 0) {
                return Promise.resolve(results);
            }
            const [firstError] = errors;
            return Promise.reject(firstError);
        }
        /**
         * Вызывает обрбаотчики require-инг модулей.
         * @param results Список модулей.
         * @param errors Список ошибок.
         * @param successCallback Обработчик на успех.
         * @param errorCallback Обрабочик на ошибку.
         */
        fireCallbacks(results, errors, successCallback, errorCallback) {
            if (errors.size === 0) {
                successCallback(...results);
                return;
            }
            if (errorCallback) {
                for (const err of errors) {
                    errorCallback(err);
                }
            }
        }
        /**
         * Извлекает модуль из кеша, либо отдаёт сигнал что его нет в кеше.
         * @param fullName Полное имя, как его зарейкварили
         * @param defineName Имя с котормы его должны дефайнить
         * @param needLoad Необходимо ли грузить модуль, если его нет.
         * @param chain Цепочка для получения результата.
         * @param ignoreError Игнорировать ли ошибку.
         */
        extractCache(fullName) {
            // Обработка для служебного зависимости exports, отдаём объект,
            // который будет наполнен експортируемыми сущностями.
            if (fullName === 'exports') {
                return {};
            }
            // TODO Сомвестимсоть со старым.
            //  В архи старых модулях юзат зависимость "module", которая возвращает в объект с полем export,
            //  в него и склыдвают, что должен возрвращать модуль.
            //  Поэтому придёться обработь сия кейс и забирать от туда результат.
            //  Чтобы откатазать от этого кейса надо все переписать на простой return
            if (fullName === 'module') {
                return {
                    exports: {},
                };
            }
            // Проверим сначал кеш по имени, которое передали в require
            if (this.cache.has(fullName)) {
                return this.cache.get(fullName);
            }
            // Если запросили модуль с условиям, например, только для браузера и оно не прошло,
            // то можно отдать сразу null и не пытаться ничего грузить.
            if (!this.moduleNeedsLoaded(fullName)) {
                this.cache.set(fullName, null);
                return null;
            }
            const defineName = this.getDefineName(fullName);
            // Проверяем нет ли в кеши модуля по имене, которое указано у него в define.
            if (this.cache.has(defineName)) {
                const module = this.cache.get(defineName);
                if (fullName.includes(CHAIN_SEPARATOR)) {
                    const res = this.extractChain(module, fullName);
                    this.cache.set(fullName, res);
                    return res;
                }
                return module;
            }
            return NO_CACHE;
        }
        isOriginJS(defineName) {
            if (defineName.endsWith(NEW_WML_EXT) || defineName.endsWith(NEW_TMPL_EXT)) {
                return false;
            }
            return true;
        }
        extractErrorCache(name) {
            const err = this.errorsCache.get(name);
            if (err) {
                return err;
            }
            const defineErr = this.errorsCache.get(this.getDefineName(name));
            if (defineErr) {
                return defineErr;
            }
        }
        injectErrorCache(name, error) {
            if (RequireError.isRequireError(error)) {
                this.errorsCache.set(name, error);
            }
        }
        injectCache(name, module, ignoreError) {
            if (RequireError.isRequireError(module)) {
                if (ignoreError && module.type === 'load') {
                    this.cache.set(name, null);
                    return null;
                }
                this.injectErrorCache(name, module);
                throw module;
            }
            this.cache.set(name, module);
            return module;
        }
        extractChain(module, fullName) {
            const chainIndex = fullName.indexOf(CHAIN_SEPARATOR);
            if (chainIndex === -1) {
                return module;
            }
            const chain = fullName.slice(chainIndex + 1).split('.');
            let result = module;
            for (const nameProp of chain) {
                if (isRetrievableObject(result) && nameProp in result) {
                    result = result[nameProp];
                    continue;
                }
                if (chain.length === 1 && nameProp === 'default') {
                    return result;
                }
                throw new RequireError(`Chain access failed at '${nameProp}' for module ${fullName};`, {
                    type: 'ChainError',
                });
            }
            return result;
        }
    }

    const TYPEOF_MODULE = Symbol.for('react.client.reference');
    const REACT_FORWARD_REF_TYPE = Symbol.for('react.forward_ref');
    const REACT_MEMO_TYPE = Symbol.for('react.memo');
    function isForwardRefOrMemo(value) {
        return (value !== null &&
            typeof value === 'object' &&
            (value.$$typeof === REACT_FORWARD_REF_TYPE || value.$$typeof === REACT_MEMO_TYPE));
    }
    /**
     * Навешивает клиентскую ссылку ($$typeof/$$id) на функцию с учётом основных проверок:
     *  - разметка только на сервере (markClientReferences) — в браузере лишние поля ломают обход;
     *  - не размечаем .server-модули (builder ставит exports.<name>.client = false);
     *  - не размечаем старые wasaby-контролы (isWasabyControl): платформа по hasOwnProperty('$$typeof')
     *    считает их React-контролами (NeedToBeCompatible), и их построение ломается.
     * @param component Функция-компонент.
     * @param fullId $$id (модуль:экспорт).
     * @param markClientReferences Размечать клиентские ссылки (ServerRequire) или нет (WebRequire).
     */
    function markClientComponent(component, fullId, markClientReferences) {
        if (!markClientReferences) {
            return;
        }
        if (component.client === false) {
            return;
        }
        if (typeof component === 'function' &&
            !!component.prototype &&
            !component.UNSAFE_isReact &&
            (!!component.superclass || // класс созданный с Core/core-extend
                typeof component.prototype.$constructor === 'function')) {
            return;
        }
        component.$$typeof = TYPEOF_MODULE;
        component.$$id = fullId;
    }
    /**
     * Раскрывает React-обёртки forwardRef/memo (render/type) и помечает клиентский компонент внутри.
     * Объект размечать нельзя — его $$typeof читает react-dom/server.
     * @param component Функция, forwardRef или memo.
     * @param fullId $$id (модуль:экспорт).
     * @param markClientReferences Размечать клиентские ссылки (ServerRequire) или нет (WebRequire).
     */
    function markClientInWrapper(component, fullId, markClientReferences) {
        if (!markClientReferences) {
            return;
        }
        // Флаг .server (client === false) лежит на самой обёртке (forwardRef/memo), а не на render/type.
        if (component.client === false) {
            return;
        }
        let target = component;
        let depth = 0;
        while (target && typeof target === 'object' && depth < 4) {
            if (target.$$typeof === REACT_FORWARD_REF_TYPE) {
                target = target.render;
                depth++;
                continue;
            }
            if (target.$$typeof === REACT_MEMO_TYPE) {
                target = target.type;
                depth++;
                continue;
            }
            break;
        }
        if (typeof target === 'function') {
            markClientComponent(target, fullId, markClientReferences);
        }
    }
    /**
     * Внедряет имя модуля в поле _moduleName в экспортируюмую сущность.
     * @param obj Экспортируемая сущность
     * @param moduleName Имя модуля.
     * @param isObject
     * @param markClientReferences Размечать экспорты как клиентские ссылки ($$typeof/$$id).
     *        Включается только на сервере (ServerRequire): в браузере (WebRequire) разметка
     *        добавляет лишние поля в экспорты и ломает обход полей модуля.
     */
    function injectModuleName(obj, moduleName, isObject, markClientReferences = false) {
        const exports = obj.__esModule && obj.default ? obj.default : obj;
        if (typeof exports === 'function') {
            // Give _moduleName to each class and BTW mark private classes
            const proto = exports.prototype;
            const isPrivateModule = moduleName.indexOf('/_') !== -1;
            if (proto) {
                if (!proto.hasOwnProperty('_moduleName')) {
                    proto._moduleName = moduleName;
                    proto._isPrivateModule = isPrivateModule || undefined;
                }
                // arrow function has no prototype
            }
            else {
                if (!exports.hasOwnProperty('_moduleName')) {
                    exports._moduleName = moduleName;
                    exports._isPrivateModule = isPrivateModule || undefined;
                }
            }
            // Клиентский компонент (default-функция) — размечаем как client-ссылку:
            // RSC-сериализатор смотрит $$typeof (react.client.reference) + $$id.
            markClientComponent(exports, moduleName, markClientReferences);
        }
        else if (isForwardRefOrMemo(exports)) {
            // default-экспорт — forwardRef/memo: _moduleName ставим всегда (независимо от .client,
            // как в rc-26.5000), а client-разметку ($$typeof/$$id) — только на сервере
            // и только для не-".server"-модулей.
            if (!exports.hasOwnProperty('_moduleName')) {
                exports._moduleName = moduleName;
            }
            markClientInWrapper(exports, moduleName, markClientReferences);
        }
        else if (
        // Give _moduleName to each private or unnamed class in public library
        typeof exports === 'object' &&
            isObject(exports) &&
            moduleName.indexOf('/_') === -1) {
            Object.keys(exports).forEach((name) => {
                const module = exports[name];
                const fullName = moduleName + ':' + name;
                // Модуль, у которого основной экспорт — forwardRef/memo (default), размечаем его render/type.
                if (isForwardRefOrMemo(module)) {
                    // forwardRef/memo: _moduleName ставим всегда (независимо от .client,
                    // как в rc-26.5000), а client-разметку ($$typeof/$$id) — только на сервере
                    // и только для не-".server"-модулей.
                    if (!module.hasOwnProperty('_moduleName')) {
                        module._moduleName = fullName;
                    }
                    markClientInWrapper(module, fullName, markClientReferences);
                    return;
                }
                // Обычные функции — только из публичных модулей. Приватные реализации
                // (resolver-компоненты плеера и т.п.) должны исполняться на сервере.
                if (typeof module === 'function') {
                    const proto = module.prototype;
                    if (proto) {
                        if (proto._isPrivateModule || !proto.hasOwnProperty('_moduleName')) {
                            proto._moduleName = fullName;
                        }
                        // Named function-компонент (не из .server-модуля) — размечаем как client-ссылку.
                        // .server-модули builder помечает exports.<name>.client = false.
                        markClientComponent(module, fullName, markClientReferences);
                        // arrow function has no prototype
                    }
                    else {
                        if (module._isPrivateModule ||
                            !module.hasOwnProperty('_moduleName')) {
                            module._moduleName = fullName;
                            markClientComponent(module, fullName, markClientReferences);
                        }
                    }
                }
            });
        }
    }

    // @ts-ignore
    const globalEnv$2 = globalThis;
    const disableLoadCss = !(globalEnv$2.wsConfig?.loadCss === undefined
        ? true
        : globalEnv$2.wsConfig.loadCss);
    const IGNORE_MODULE = 'SBIS3.CONTROLS';
    /**
     * Старые страницы хранят имя темы в wsConfig.themeName
     * Достаём из конфигурации тему. Если конфигурация отсутствует или
     * отсутствует свойство themeName, значит считаем, что работаем с онлайном и
     * позволяем грузить онлайновские контролы.
     * @param name Имя модуля
     */
    function resolveSuffix(name) {
        return globalEnv$2.wsConfig?.themeName && name === IGNORE_MODULE;
    }
    /**
     * Загружает и дефанит модули с именем css!${ModuleName}
     * @param module Модуль
     * @param buildUrl Функция для формирования URL
     * @param crossOrigin Являеться запрос cross origin
     */
    async function css (defineName, filePath, context) {
        if (disableLoadCss || resolveSuffix(context.getRootDir(filePath))) {
            return null;
        }
        const url = context.buildUrl(filePath, 'css');
        try {
            await context.loader.link(url);
            return null;
        }
        catch (err) {
            throw new RequireError(`Failed to load CSS module "${defineName}" file by url "${url}".`, {
                cause: err,
                type: 'load',
            });
        }
    }

    const FONT_SIZES = ['s', 'st', 'm'];
    const DEFAULT_SIZE = 's';
    const OLD_VERSION_CHROME = 80;
    const CEF_CONVERTER_BROWSER_NAME = 'SbisCefConverter';
    function detectCompatible(env) {
        try {
            if (!env) {
                return true;
            }
            const isCEF = env.constants.browser.chrome &&
                env.constants.browser.userAgent.includes(CEF_CONVERTER_BROWSER_NAME);
            if (isCEF) {
                return true;
            }
            const isOldChrome = env.detection.chrome && env.detection.chromeVersion < OLD_VERSION_CHROME;
            if (isOldChrome) {
                return true;
            }
            return false;
        }
        catch {
            return true;
        }
    }
    function getFontInfo(filePath, env) {
        const [name, requestedSize] = filePath.split('?').reverse();
        const size = FONT_SIZES.includes(requestedSize) ? requestedSize : DEFAULT_SIZE;
        const compatible = detectCompatible(env);
        const path = `${name}_${size}${compatible ? '_compatible' : ''}`;
        const family = path.slice(path.lastIndexOf('/') + 1);
        return {
            path,
            fontFamilySpec: `"${name.split('/')[0]}__${family}", "${family}"`,
        };
    }

    async function font (_defineName, filePath, context) {
        try {
            const [env] = (await context.require(['optional!Env/Env']));
            const font = getFontInfo(filePath, env);
            await context.require([`css!${font.path}`]);
            await document.fonts.load(`16px ${font.fontFamilySpec}`);
            return true;
        }
        catch (err) {
            if (typeof console === 'object') {
                // eslint-disable-next-line no-console
                console.error(err);
            }
            return false;
        }
    }

    /**
     * Браузерный загрузчик для JS
     * @author Кудрявцев И.С.
     */
    /**
     * Загружает и дефанит модули с именем ${ModuleName}
     * @param fileInfo
     * @param moduleInfo Информация о UI модулей, в котором живём модуль.
     * @param context
     */
    async function js (defineName, filePath, context) {
        const url = context.buildUrl(filePath, 'js');
        try {
            await context.loader.script(url);
            if (context.definedMap.has(defineName)) {
                return DEFINE_MODULE;
            }
            return null;
        }
        catch (err) {
            throw new RequireError(`Failed to load JavaScript module "${defineName}" file by url "${url}".`, {
                cause: err,
                type: 'load',
            });
        }
    }

    /**
     * Загружает и дефанит модули с именем wml!${ModuleName}
     * @param fileInfo
     * @param moduleInfo Информация о UI модулей, в котором живём модуль.
     * @param context Require
     * @param ext Расширения шаблона.
     * @param deps Дополнительные зависимости.
     */
    async function wml (defineName, filePath, context) {
        return js(defineName, `${filePath}.wml`, context);
    }

    /**
     * Загружает и дефанит модули с именем tmpl!${ModuleName}
     * @param fileInfo
     * @param moduleInfo Информация о UI модулей, в котором живём модуль.
     * @param context Require
     */
    function tmpl (defineName, filePath, context) {
        return js(defineName, `${filePath}.tmpl`, context);
    }

    let defaultTranslator;
    let controller;
    function getDefaultTranslator(context) {
        if (defaultTranslator) {
            return defaultTranslator;
        }
        // Здесь можно заюзать синхроный require, потому что I18n/singletonI18n точно был загржен ради контроллера.
        const { Translator } = context.require('I18n/singletonI18n');
        const emptyTranslator = new Translator({}, controller);
        defaultTranslator = (key, module, pluralNumber, isTemplate) => {
            return emptyTranslator.translate(key, module, pluralNumber, isTemplate);
        };
        return defaultTranslator;
    }
    /**
     * Загружает и дефанит модули с именем i18n!${ModuleName}
     * @param module Модуль
     * @param context Require
     */
    async function i18n (_defineName, filePath, context) {
        if (!controller) {
            controller = (await context.require(['I18n/singletonI18n:controller']))[0];
        }
        if (filePath === 'controller?I18n/controller') {
            await controller.isReady();
            return controller;
        }
        if (!controller.isEnabled) {
            return getDefaultTranslator(context);
        }
        const rootDir = context.getRootDir(filePath);
        if (!rootDir) {
            return getDefaultTranslator(context);
        }
        if (controller.translators.hasOwnProperty(rootDir)) {
            const translator = controller.translators[rootDir];
            return translator.translate.bind(translator);
        }
        try {
            const translator = await controller.getTranslator(rootDir);
            return translator.translate.bind(translator);
        }
        catch (err) {
            return getDefaultTranslator(context);
        }
    }

    /**
     * Браузерный загрузчик для json
     * @author Кудрявцев И.С.
     */
    /**
     * Загружает и дефанит модули с именем json!${ModuleName}
     * @param module Модуль
     * @param buildUrl Функция для формирования URL
     * @param crossOrigin Являеться запрос cross origin
     */
    async function json (defineName, filePath, context) {
        const url = context.buildUrl(filePath, 'json');
        try {
            let text = await context.loader.fetch(url);
            if (text === '') {
                //Возможно пришёл пустой файл из кеша, попробуем перезопрасить мимо кеша брауезра.
                text = await context.loader.fetch(url, true);
            }
            try {
                return JSON.parse(text);
            }
            catch (err) {
                err.message += `\nJSON content: "${text}"`;
                throw err;
            }
        }
        catch (err) {
            throw new RequireError(`Failed to load JSON module "${defineName}" file by url "${url}".`, {
                cause: err,
                type: 'load',
            });
        }
    }

    /**
     * Браузерный загрузчик для текстового представления
     * @author Кудрявцев И.С.
     */
    /**
     * Загружает и дефанит модули с именем text!${ModuleName}
     * @param module Модуль
     * @param buildUrl Функция для формирования URL
     * @param crossOrigin Являеться запрос cross origin
     * @param context
     */
    async function text (defineName, filePath, context) {
        const splitName = filePath.split('.');
        const ext = splitName.pop();
        const path = splitName.join('.');
        const url = context.buildUrl(path, ext);
        try {
            return await context.loader.fetch(url);
        }
        catch (err) {
            throw new RequireError(`Failed to load TEXT module "${defineName}" file by url "${url}".`, {
                cause: err,
                type: 'load',
            });
        }
    }

    /**
     * Браузерный загрузчик для xhtml
     * @author Кудрявцев И.С.
     */
    // TODO https://rollupjs.org/troubleshooting/#eval2-eval
    // eslint-disable-next-line no-eval
    const eval2 = eval;
    /**
     * Компилирует шаблон
     * @param f
     * @param name
     */
    function mkTemplate(f, name) {
        const fname = name.replace(/[^a-z0-9]/gi, '_');
        // Создается именованая функция с понятным названием чтобы из стэка можно было понять битый шаблон
        // eslint-disable-next-line no-new-func
        const factory = new Function('f', 'return function ' + fname + '(){ return f.apply(this, arguments); }');
        const result = factory(f);
        result.toJSON = function () {
            const serialized = {
                $serialized$: 'func',
                module: 'html!' + name,
            };
            return serialized;
        };
        return result;
    }
    /**
     * Загружает и дефанит модули с именем html!${ModuleName}
     * @param module Модуль
     * @param buildUrl Функция для формирования URL
     * @param crossOrigin Являеться запрос cross origin
     * @param context Require
     */
    async function html (defineName, filePath, context) {
        const url = context.buildUrl(filePath, 'xhtml');
        try {
            await context.require(['i18n!' + context.getRootDir(filePath)]);
            const html = await context.loader.fetch(url);
            const isCompiledModule = html && html.startsWith('define');
            if (isCompiledModule) {
                eval2(html);
                return DEFINE_MODULE;
            }
            const [doT] = await context.require(['optional!Core/js-template-doT']);
            const config = doT.getSettings();
            config.strip = false;
            return mkTemplate(doT.template(html, config, undefined, undefined, filePath), filePath);
        }
        catch (err) {
            throw new RequireError(`Failed to load HTML module "${defineName}" file by url "${url}".`, {
                cause: err,
                type: 'load',
            });
        }
    }

    const PACKABLE_EXTENSION = ['js', 'css', 'wml', 'tmpl', 'html'];
    const BUNDLE_EXTENSION = '.package';
    const BUNDLE_MAP_NAME = 'packageMap.json';
    const PERCENTAGE_BASE = 100;
    // Задаем сколько процентов модулей из пакета должны быть загружены, чтобы мы его не грузили.
    const PERCENTAGE_OF_LOADED_MODULES_TO_DISABLE = 50;
    const regExpExt = /\.css$|\.js$/;
    const loadingMap = new Map();
    const packageInfoMap = new Map();
    function isDictionary(modulePath) {
        return modulePath.split('/')[1] === 'lang';
    }
    /**
     * Проверить, что это пакумеое расширение
     * @param extension Расширение
     */
    function isPackableExtension(extension) {
        return PACKABLE_EXTENSION.includes(extension);
    }
    /**
     * Проверть, что это бандл
     * @param path Путь до файла
     */
    function isBundle(path) {
        return path.endsWith(BUNDLE_EXTENSION);
    }
    /**
     * Проверить, что это карта пакетов
     * @param path Путь до файла
     */
    function isBundlesMap(path) {
        return path.endsWith(BUNDLE_MAP_NAME);
    }
    /**
     * Получить полную информацию по пакетам.
     * @param packagesInfo Информация о пакетах.
     * @param context Require
     */
    async function getFullPackagesInfo(moduleName, context) {
        let promise = loadingMap.get(moduleName);
        if (!promise) {
            promise = loadFullPackageInfo(moduleName, context);
            loadingMap.set(moduleName, promise);
        }
        return promise;
    }
    /**
     * Загрузить полную информацию по пакетам.
     * Загружает карту пакетов.
     * Проверяет сколько модулей из пакета уже были загружено. Если их больше задано значения, пакет не грузиться.
     * Если все пакеты попали в исключение, то исключает карту целиком.
     * @param packagesInfo Информация о пакетах.
     * @param context Require
     */
    async function loadFullPackageInfo(UIModuleName, context) {
        const packagesLoadedStatus = {};
        const disabledPackages = new Set();
        const normalizeMap = {};
        const packageMapPath = `${UIModuleName}/${BUNDLE_MAP_NAME}`;
        try {
            const map = (await context.require([packageMapPath]))[0];
            for (const [moduleName, packagePath] of Object.entries(map)) {
                const defineName = transformOldWmlToNew(moduleName);
                const packageName = packagePath.replace('.min.', '.');
                // TODO Надо чтобы билдер возрвщал без min
                normalizeMap[defineName] = packageName;
                if (!packagesLoadedStatus.hasOwnProperty(packageName)) {
                    packagesLoadedStatus[packageName] = {
                        all: 0,
                        loaded: 0,
                    };
                }
                ++packagesLoadedStatus[packageName].all;
                if (context.loaded(defineName)) {
                    ++packagesLoadedStatus[packageName].loaded;
                }
            }
            // Если файлы, которые упакованы, были удалены, мы обязаны загрузить пакет, поэтому отключаем фильтрацию.
            if (context.packedFilesRemoved) {
                return {
                    map: normalizeMap,
                    disabledPackages,
                    disabledMap: false,
                };
            }
            for (const [packageName, { all, loaded }] of Object.entries(packagesLoadedStatus)) {
                if (packageName.endsWith('.css')) {
                    if (loaded > 0) {
                        disabledPackages.add(packageName);
                    }
                    continue;
                }
                const percentageLoaded = Math.floor((loaded / all) * PERCENTAGE_BASE);
                if (percentageLoaded > PERCENTAGE_OF_LOADED_MODULES_TO_DISABLE) {
                    disabledPackages.add(packageName);
                }
            }
            return {
                map: normalizeMap,
                disabledPackages,
                disabledMap: Object.keys(packagesLoadedStatus).length === disabledPackages.size,
            };
        }
        catch (err) {
            // Если файлы, которые упакованы, были удалены, мы обязаны загрузить пакет, поэтому игнорировать ошибку загрузки мапы нельзя.
            if (context.packedFilesRemoved) {
                throw err;
            }
            // Если мы не смогли получить карту пакетов, просто грузим модуль отдельно, чтобы не ломать функционал для пользователя.
            /* eslint-disable-next-line no-console */
            console.error(err);
            return {
                map: {},
                disabledPackages: new Set(),
                disabledMap: true,
            };
        }
        finally {
            loadingMap.delete(UIModuleName);
        }
    }
    /**
     * Определяет и вызывает загрузчик, для пакета или для файла.
     * @param packagesInfo Информация о пакетах UI модуля
     * @param fileInfo
     * @param moduleInfo Информация о UI модулей, в котором живём модуль.
     * @param context Require
     * @param defaultLoader Дефолтный загрузчик, применяется, если модуль не в пакете.
     */
    function callLoader(packagesInfo, defineName, filePath, loaderName, context, defaultLoader) {
        if (packagesInfo.map.hasOwnProperty(defineName)) {
            let packagePath = packagesInfo.map[defineName];
            if (packagesInfo.disabledPackages.has(packagePath)) {
                return defaultLoader(defineName, filePath, context);
            }
            packagePath = packagePath.replace(regExpExt, '');
            if (loaderName === 'css') {
                return css(defineName, packagePath, context);
            }
            return js(defineName, packagePath, context);
        }
        return defaultLoader(defineName, filePath, context);
    }
    /**
     * Загружает и дефанит модули из пакетов
     * @param module Модуль
     * @param moduleInfo Информация о UI модулей, в котором живём модуль.
     * @param context Require
     * @param defaultLoader Дефолтный загрузчик, применяется, если модуль не в пакете.
     */
    async function bundleLoader (defineName, filePath, loaderName, context, defaultLoader) {
        if (isBundle(filePath) ||
            !isPackableExtension(loaderName) ||
            isBundlesMap(filePath) ||
            isDictionary(filePath)) {
            return defaultLoader(defineName, filePath, context);
        }
        const moduleName = context.getRootDir(filePath);
        if (context.isDebugModule(moduleName)) {
            return defaultLoader(defineName, filePath, context);
        }
        let packagesInfo = packageInfoMap.get(moduleName);
        if (packagesInfo) {
            if (packagesInfo.disabledMap) {
                return defaultLoader(defineName, filePath, context);
            }
            return callLoader(packagesInfo, defineName, filePath, loaderName, context, defaultLoader);
        }
        packagesInfo = await getFullPackagesInfo(moduleName, context);
        packageInfoMap.set(moduleName, packagesInfo);
        return callLoader(packagesInfo, defineName, filePath, loaderName, context, defaultLoader);
    }

    let dialogIsOpen = false;
    function showErrorDialog(message, header, buttonText, onConfirm) {
        if (dialogIsOpen) {
            return;
        }
        // Удаляем старые экземпляры, если они ещё висят
        const existingDialog = document.getElementById('custom-alert-dialog');
        const existingOverlay = document.getElementById('custom-alert-overlay');
        if (existingDialog)
            existingDialog.remove();
        if (existingOverlay)
            existingOverlay.remove();
        // 1. Затемняющий overlay — блокирует взаимодействие со страницей
        const overlay = document.createElement('div');
        overlay.id = 'custom-alert-overlay';
        overlay.style.cssText = `
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 1999;
  `;
        // 2. Сам диалог (контейнер вместо нативного <dialog>)
        const dialog = document.createElement('div');
        dialog.id = 'custom-alert-dialog';
        dialog.setAttribute('role', 'alertdialog');
        dialog.setAttribute('aria-labelledby', 'confirmation-message');
        dialog.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 2000;
      box-sizing: border-box;
      width: 350px;
      max-width: calc(100vw - 32px);
      max-height: calc(100vh - 32px);
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: 8px;
      overflow: auto;
      background: #fff;
      box-shadow: 0 0 46px rgba(0, 0, 0, 0.12), 0 0 15px rgba(0, 0, 0, 0.12);
      color: #000;
      font-family: "Inter", "Twemoji Mozilla", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", sans-serif;
      font-size: 14px;
      line-height: normal;
      letter-spacing: -0.1974px;
      text-align: left;
  `;
        // 3. Внутренний контейнер с градиентным фоном
        const inner = document.createElement('div');
        inner.style.cssText = `
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      border-radius: 8px;
      background-color: rgba(220, 34, 25, 0.08);
      background-image: radial-gradient(210% 260% at 25% -15%, rgb(255, 255, 255) 0, rgba(255, 255, 255, 0) 100%);
  `;
        // 4. Красный индикатор-полоска сверху
        const indicatorWrap = document.createElement('div');
        indicatorWrap.style.cssText = 'display: flex; flex-shrink: 0;';
        const indicator = document.createElement('div');
        indicator.setAttribute('aria-hidden', 'true');
        indicator.style.cssText = `
      width: 40px;
      height: 3px;
      min-height: 3px;
      margin: 20px auto;
      border-radius: 24px;
      background: #dc2219;
  `;
        indicatorWrap.appendChild(indicator);
        inner.appendChild(indicatorWrap);
        // 5. Заголовок
        const titleEl = document.createElement('div');
        titleEl.textContent = header;
        titleEl.style.cssText = `
      box-sizing: border-box;
      margin-bottom: 8px;
      color: #000;
      font-size: 18px;
      line-height: 24px;
      letter-spacing: -0.1974px;
      text-align: center;
  `;
        inner.appendChild(titleEl);
        // 6. Текст ошибки (основной блок)
        const textWrap = document.createElement('div');
        textWrap.style.cssText = 'box-sizing: border-box; padding: 0 24px 24px;';
        const textEl = document.createElement('div');
        textEl.id = 'confirmation-message';
        textEl.textContent = message;
        textEl.style.cssText = `
      margin: 0;
      padding: 0;
      color: #656C87;
      font-size: 15px;
      line-height: 20px;
      letter-spacing: -0.1974px;
      text-align: center;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
  `;
        textWrap.appendChild(textEl);
        inner.appendChild(textWrap);
        // 7. Кнопка
        const formWrap = document.createElement('div');
        formWrap.style.cssText = `
      display: flex;
      flex-shrink: 0;
      align-items: baseline;
      justify-content: center;
      margin: 0;
      padding: 0 24px 24px;
      border: 0;
  `;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = buttonText;
        btn.style.cssText = `
      appearance: none;
      display: inline-block;
      box-sizing: border-box;
      min-width: 86px;
      height: 24px;
      width: 126.05px;
      margin: 0;
      padding: 0 12px;
      border: 0.8px solid #F88F62;
      border-radius: 100px;
      background: #fff;
      box-shadow: none;
      color: #000;
      font-family: "Inter", "Twemoji Mozilla", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", sans-serif;
      font-size: 14px;
      font-weight: 400;
      line-height: 22.4px;
      letter-spacing: -0.1974px;
      text-align: center;
      white-space: nowrap;
      cursor: pointer;
  `;
        btn.addEventListener('click', () => {
            if (typeof onConfirm === 'function') {
                onConfirm();
            }
            overlay.remove();
            dialog.remove();
            dialogIsOpen = false;
        }, { once: true });
        formWrap.appendChild(btn);
        inner.appendChild(formWrap);
        // Сборка
        dialog.appendChild(inner);
        document.body.appendChild(overlay);
        document.body.appendChild(dialog);
        dialogIsOpen = true;
        btn.focus();
    }

    // @ts-ignore
    const globalEnv$1 = globalThis;
    const NOT_FOUND_CODE = 404;
    const ERROR_THRESHOLD = 10;
    const ERROR_WINDOW_MS = 5000;
    const LIFETIME_FALLBACK_COOKIE = 14400;
    globalEnv$1.TIME_OF_RELEVANCE_OF_CONTENTS = 86_400_000;
    const loadingUrls = new Map();
    const loadedUrls = new Set();
    const errorUrls = new Map();
    const staticDomains = getAllStaticDomains();
    const rootDomain = `//${location.host}`;
    let lastCheckContents = Date.now();
    let actualContents;
    const scriptsWithHandlers = new WeakSet();
    const registryRidUrl = new Set();
    const errorState = new Map();
    for (const domain of staticDomains) {
        errorState.set(domain, new Set());
    }
    let nextResourcesBlock = 1;
    let isProcessingResourcesBlock = false;
    function isOwnRequireResource(script) {
        const id = script.id;
        return id === 'WebRequire' || id === 'contents';
    }
    function processNextResourcesBlock() {
        if (isProcessingResourcesBlock) {
            return;
        }
        const callback = globalEnv$1.callbacksForResourcesBlock.get(nextResourcesBlock);
        if (!callback) {
            isProcessingResourcesBlock = false;
            return;
        }
        isProcessingResourcesBlock = true;
        globalEnv$1.callbacksForResourcesBlock.delete(nextResourcesBlock);
        setTimeout(async function () {
            try {
                await callback();
            }
            catch (err) {
                showErrorDialog('Проверьте подключение к интернету и перезагрузите страницу.', 'Ошибка загрузки ресурсов', 'Перезагрузить', () => location.reload());
            }
            finally {
                isProcessingResourcesBlock = false;
                nextResourcesBlock++;
                processNextResourcesBlock();
            }
        }, 0);
    }
    function registryResourceInBlock(node, url) {
        if (node.dataset.rid === undefined || registryRidUrl.has(url)) {
            return;
        }
        const blockId = Number(node.dataset.rid);
        const resourcesBlock = globalEnv$1.resourcesBlock?.get(blockId);
        registryRidUrl.add(url);
        if (!resourcesBlock) {
            return;
        }
        resourcesBlock.count = resourcesBlock.count - 1;
        if (resourcesBlock.count > 0) {
            return;
        }
        globalEnv$1.resourcesBlock?.delete(blockId);
        const requireListFn = () => {
            return new Promise((resolve, reject) => {
                require(resourcesBlock.rootModules, function () {
                    resolve(true);
                }, function (err) {
                    reject(err);
                });
            });
        };
        globalEnv$1.callbacksForResourcesBlock.set(blockId, requireListFn);
        processNextResourcesBlock();
    }
    function checkFallbackCondition(domain) {
        const now = Date.now();
        const timestamps = errorState.get(domain);
        if (!timestamps) {
            return false;
        }
        // Удаляем старые отметки (старше 12 сек)
        for (const time of timestamps) {
            if (now - time > ERROR_WINDOW_MS) {
                timestamps.delete(time);
            }
        }
        timestamps.add(now);
        return timestamps.size > ERROR_THRESHOLD;
    }
    function isCrossOriginUrl(url) {
        return !url.includes(rootDomain);
    }
    function createTimeoutAbortSignal(timeout) {
        if (typeof AbortSignal.timeout === 'function') {
            return { signal: AbortSignal.timeout(timeout) };
        }
        else {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => {
                controller.abort();
            }, timeout);
            return { signal: controller.signal, timeoutId };
        }
    }
    function createTimeoutAbortPromise(timeout, targetPromise) {
        return new Promise((resolve, reject) => {
            const { signal, timeoutId } = createTimeoutAbortSignal(timeout);
            const onAbort = () => {
                reject(new Error(`The process timed out ${timeout} ms.`));
            };
            const cleanup = () => {
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                signal.removeEventListener('abort', onAbort);
            };
            signal.addEventListener('abort', onAbort, { once: true });
            targetPromise.then(resolve).catch(reject).finally(cleanup);
        });
    }
    async function getActualContentsVersion() {
        const response = await fetch('/?psversion');
        if (response.ok) {
            return response.text();
        }
        return '';
    }
    async function loadActualContents() {
        const url = globalEnv$1.requirejs.instance.buildUrl('contents', 'json').replace('.min.', '.');
        const response = await fetch(url);
        if (response.ok) {
            return response.json();
        }
        return globalEnv$1.contents;
    }
    async function contentsIsActual() {
        if (Date.now() - lastCheckContents > globalEnv$1.TIME_OF_RELEVANCE_OF_CONTENTS) {
            const actualVersion = await getActualContentsVersion();
            lastCheckContents = Date.now();
            if (globalEnv$1.contents?.buildnumber !== actualVersion) {
                actualContents = await loadActualContents();
                return false;
            }
            return true;
        }
        return globalEnv$1.contents?.buildnumber === actualContents.buildnumber;
    }
    async function pingFileWithActualVersion(moduleUrl, timeout, err) {
        const url = new URL(moduleUrl, location.href);
        const req = globalEnv$1.requirejs.instance;
        const rootDir = req.getRootDir(req.getModulePathFromUrl(url));
        const actualBuildnumber = actualContents.modules?.[rootDir]?.buildnumber;
        if (!actualBuildnumber || actualBuildnumber === url.searchParams.get('x_module')) {
            throw err;
        }
        url.searchParams.set('x_module', actualBuildnumber);
        return pingUrl(url.toString(), timeout);
    }
    async function pingUrl(url, timeout) {
        const { signal } = createTimeoutAbortSignal(timeout);
        const mode = isCrossOriginUrl(url) ? 'cors' : 'no-cors';
        let response;
        try {
            response = await fetch(url, {
                method: 'HEAD',
                mode,
                signal,
            });
        }
        catch (err) {
            throw new FetchError(undefined, err);
        }
        if (!response.ok) {
            throw new FetchError(response);
        }
    }
    async function convertToFetchError(error, url, timeout) {
        if (FetchError.isFetchError(error)) {
            return error;
        }
        try {
            await pingUrl(url, timeout);
        }
        catch (err) {
            return err;
        }
        return new FetchError();
    }
    async function prepareError(error, url, timeout) {
        const err = await convertToFetchError(error, url, timeout);
        if (err.code === NOT_FOUND_CODE) {
            if (await contentsIsActual()) {
                throw err;
            }
            try {
                await pingFileWithActualVersion(url, timeout, err);
            }
            catch (_err) {
                throw err;
            }
            globalEnv$1.requirejs.instance.downloadBlocked =
                'Download is blocked. Due to an outdated contents.js, requests for static content with 404 response codes were recorded.';
            showErrorDialog('Страницу необходимо перезагрузить', 'Сайт был обновлен', 'Перезагрузить', () => location.reload());
        }
        return err;
    }
    async function loadWithFallback(link, timeout, loader, error, target) {
        const url = new URL(link, location.href);
        const currentNumber = staticDomains.indexOf(url.host);
        if (currentNumber === -1 || location.host === url.host) {
            throw await prepareError(error, url.toString(), timeout);
        }
        const numCdnDomain = currentNumber + 1;
        const isCdnActual = globalEnv$1.requirejs.instance.currentNumberDomain === currentNumber;
        if (isCdnActual && checkFallbackCondition(url.host)) {
            if (staticDomains.length === numCdnDomain) {
                throw await prepareError(error, url.toString(), timeout);
            }
            const domains = staticDomains.join('&');
            document.cookie = `res_loader_cdn_idx=${numCdnDomain}:::${domains}; max-age=${LIFETIME_FALLBACK_COOKIE}; path=/`;
            globalEnv$1.requirejs.instance.currentNumberDomain = numCdnDomain;
        }
        url.host = staticDomains[numCdnDomain] || location.host;
        //@ts-ignore
        const dataset = target?.dataset;
        target?.remove();
        return loader(url.href, timeout, dataset);
    }
    async function subscribeDownloadLink(url, node, timeout, callback) {
        const loadPromise = new Promise((resolve, reject) => {
            node.addEventListener('load', () => {
                loadedUrls.add(url);
                if (callback) {
                    callback(node);
                }
                resolve();
            });
            node.addEventListener('error', reject);
            scriptsWithHandlers.add(node);
        });
        try {
            try {
                await createTimeoutAbortPromise(timeout, loadPromise);
            }
            catch (err) {
                await loadWithFallback(url, timeout, tagLink, err, node);
            }
        }
        finally {
            loadingUrls.delete(url);
        }
    }
    async function subscribeDownloadScript(url, node, timeout) {
        const loadPromise = new Promise((resolve, reject) => {
            node.addEventListener('load', () => {
                registryResourceInBlock(node, url);
                loadedUrls.add(url);
                resolve();
            });
            node.addEventListener('error', reject);
            scriptsWithHandlers.add(node);
        });
        try {
            try {
                await createTimeoutAbortPromise(timeout, loadPromise);
            }
            catch (err) {
                await loadWithFallback(url, timeout, tagScript, err, node);
            }
            const error = errorUrls.get(url);
            if (error) {
                errorUrls.delete(url);
                throw error;
            }
        }
        finally {
            loadingUrls.delete(url);
        }
    }
    function startTrackingLink(link, timeout, callback) {
        const url = link.href;
        if (!url) {
            return;
        }
        // Следим только за css, шрифты и картинки,
        // если они упали и так перезапросяться от файла, который их запросил.
        if (link.rel !== 'stylesheet') {
            return;
        }
        if (link.sheet) {
            loadedUrls.add(url);
            callback(link);
            return;
        }
        if (!loadingUrls.has(url)) {
            const loadPromise = subscribeDownloadLink(url, link, timeout, callback);
            loadingUrls.set(url, loadPromise);
            loadPromise
                .catch((err) => {
                /* eslint-disable-next-line no-console */
                console.error(err);
            })
                .finally(() => {
                loadingUrls.delete(url);
            });
        }
    }
    function startTrackingScript(script, timeout) {
        const url = script.src;
        if (!url) {
            return;
        }
        if (loadedUrls.has(url) || isOwnRequireResource(script)) {
            return;
        }
        if (!loadingUrls.has(url)) {
            const loadPromise = subscribeDownloadScript(url, script, timeout);
            loadingUrls.set(url, loadPromise);
            loadPromise
                .catch(() => {
                registryResourceInBlock(script, script.src);
            })
                .finally(() => {
                loadingUrls.delete(url);
            });
        }
    }
    function startTrackingResource(links, timeout, callback) {
        for (const link of links) {
            if (link.tagName === 'LINK') {
                startTrackingLink(link, timeout, callback);
            }
            if (link.tagName === 'SCRIPT') {
                startTrackingScript(link, timeout);
            }
        }
    }
    function tagLink(url, timeout) {
        const fullUrl = new URL(url, location.href).href;
        if (loadedUrls.has(fullUrl)) {
            return Promise.resolve();
        }
        const cachePromise = loadingUrls.get(fullUrl);
        if (cachePromise) {
            return cachePromise;
        }
        const node = document.createElement('link');
        node.rel = 'stylesheet';
        node.href = url;
        if (isCrossOriginUrl(url)) {
            node.crossOrigin = 'anonymous';
        }
        const loadPromise = subscribeDownloadLink(fullUrl, node, timeout);
        loadingUrls.set(fullUrl, loadPromise);
        document.head.appendChild(node);
        return loadPromise;
    }
    function tagScript(url, timeout, customAttr) {
        const fullUrl = new URL(url, location.href).href;
        const cachePromise = loadingUrls.get(fullUrl);
        if (loadedUrls.has(fullUrl)) {
            return Promise.resolve();
        }
        if (cachePromise) {
            return cachePromise;
        }
        const node = document.createElement('script');
        node.type = 'text/javascript';
        node.async = true;
        node.src = url;
        if (customAttr) {
            for (const [name, value] of Object.entries(customAttr)) {
                node.dataset[name] = value;
            }
        }
        if (isCrossOriginUrl(url)) {
            node.crossOrigin = 'anonymous';
        }
        const loadPromise = subscribeDownloadScript(fullUrl, node, timeout);
        loadingUrls.set(fullUrl, loadPromise);
        document.head.appendChild(node);
        return loadPromise;
    }
    async function fetchLoader(url, timeout, opts = {}) {
        const mode = isCrossOriginUrl(url) ? 'cors' : 'no-cors';
        const { signal } = createTimeoutAbortSignal(timeout);
        let response;
        try {
            response = await fetch(url, {
                mode,
                signal,
                ...opts,
            });
        }
        catch (err) {
            return loadWithFallback(url, timeout, fetchLoader, new FetchError(undefined, err));
        }
        if (!response.ok) {
            return loadWithFallback(url, timeout, fetchLoader, new FetchError(response));
        }
        return response.text();
    }
    class FetchError extends Error {
        constructor(response, error) {
            super(error?.message || '');
            if (response && !error) {
                this.type = 'HTTP ERROR';
            }
            else if (error?.name === 'TypeError') {
                this.type = 'Network/CORS/browser';
            }
            else if (error?.name === 'AbortError' || error?.name === 'TimeoutError') {
                this.type = 'Timeout';
            }
            else {
                this.type = 'Unexpected error';
            }
            this.name = 'FetchError';
            this.code = response?.status;
            this.status = response?.statusText;
            this.nativeMessage = error?.message || '';
            this.message = this.buildMessage();
        }
        static isFetchError(err) {
            return err instanceof FetchError;
        }
        buildMessage() {
            if (this.code === NOT_FOUND_CODE) {
                return `File not found. HTTP code: ${this.code}`;
            }
            if (this.type === 'Unexpected error') {
                return `Unexpected error: All attempts to load the file failed, but the HEAD request was successful. Possibly blocked by the browser.`;
            }
            const code = this.code ? `HTTP code: ${this.code}\n` : '';
            const status = this.status ? `statusText: ${this.status}\n` : '';
            const native = this.nativeMessage ? `Native Message: ${this.nativeMessage}` : '';
            return `${this.type}\n${code}${status}${native}`;
        }
    }
    class Loader {
        constructor(timeout) {
            this.timeout = timeout;
            actualContents = globalEnv$1.contents;
            window.removeEventListener('error', globalEnv$1.onErrorRequireRegistry, true);
            window.addEventListener('error', (event) => this.processError(event), true);
            const callbacksForResourcesBlock = globalEnv$1.callbacksForResourcesBlock || new Map();
            // Такой способо нужен, чтобы точно обспечить все кейсы.
            // Когда регистрация нового обрабочика происходит после того как прошла обработка очереди,
            // она зависает навсегда, потому не кому её толкнуть.
            //@ts-ignore
            globalEnv$1.callbacksForResourcesBlock = {
                set(key, value) {
                    callbacksForResourcesBlock.set(key, value);
                    //Толкаем орередь, если зарегали новый обработчик
                    processNextResourcesBlock();
                    return callbacksForResourcesBlock;
                },
                get(key) {
                    return callbacksForResourcesBlock.get(key);
                },
                delete(key) {
                    return callbacksForResourcesBlock.delete(key);
                },
            };
            if (globalEnv$1.loadedScriptsFromBlock) {
                globalEnv$1.ols = (script) => {
                    registryResourceInBlock(script, script.src);
                    loadedUrls.add(script.src);
                };
                for (const script of globalEnv$1.loadedScriptsFromBlock) {
                    registryResourceInBlock(script, script.src);
                    loadedUrls.add(script.src);
                }
                globalEnv$1.loadedScriptsFromBlock = undefined;
            }
            if (globalEnv$1.preRegistryErrors) {
                for (const error of globalEnv$1.preRegistryErrors) {
                    this.processError(error);
                }
                globalEnv$1.preRegistryErrors.clear();
            }
        }
        processError(event) {
            if (event.target instanceof HTMLLinkElement) {
                if (scriptsWithHandlers.has(event.target)) {
                    return;
                }
                const url = event.target.href;
                if (!loadingUrls.has(url)) {
                    const loadPromise = loadWithFallback(url, this.timeout, tagLink, event, event.target);
                    loadingUrls.set(url, loadPromise);
                    loadPromise
                        .catch((err) => {
                        /* eslint-disable-next-line no-console */
                        console.error(err);
                    })
                        .finally(() => {
                        loadingUrls.delete(url);
                    });
                }
                return;
            }
            if (event.target instanceof HTMLScriptElement) {
                const script = event.target;
                // У require свой обработчик ошибки и своя логика fallback,
                // если мы дошли до того кода, значит она сработало и не надо обрабатывать его.
                if (scriptsWithHandlers.has(script) || isOwnRequireResource(script)) {
                    return;
                }
                const url = script.src;
                if (!loadingUrls.has(url)) {
                    const loadPromise = loadWithFallback(url, this.timeout, tagScript, event, script);
                    loadingUrls.set(url, loadPromise);
                    loadPromise
                        .catch(() => {
                        registryResourceInBlock(script, script.src);
                    })
                        .finally(() => {
                        loadingUrls.delete(url);
                    });
                }
                return;
            }
            const { message, filename, lineno, colno, error } = event;
            if (filename && error && (loadingUrls.has(filename) || loadedUrls.has(filename))) {
                if (message?.includes('SyntaxError')) {
                    const wrapped = new Error(`SyntaxError: ${message}; LINE: ${lineno}, COL: ${colno}`);
                    wrapped.stack = error.stack;
                    errorUrls.set(filename, wrapped);
                }
                else {
                    errorUrls.set(filename, error);
                }
            }
        }
        detectLinks(callback) {
            startTrackingResource(Array.from(document.head.children), this.timeout, callback);
            const observer = new MutationObserver((mutationsList) => {
                for (const mutation of mutationsList) {
                    startTrackingResource(Array.from(mutation.addedNodes), this.timeout, callback);
                }
            });
            observer.observe(document.head, { childList: true });
            const bodyObserver = new MutationObserver(() => {
                const deps = document.querySelector('body > .wasabyJSDeps');
                if (deps) {
                    startTrackingResource(Array.from(deps.children), this.timeout, callback);
                    observer.observe(deps, { childList: true });
                    bodyObserver.disconnect();
                }
                if (document.body) {
                    bodyObserver.observe(document.body, { childList: true });
                }
            });
            const deps = document.querySelector('body > .wasabyJSDeps');
            if (deps) {
                startTrackingResource(Array.from(deps.children), this.timeout, callback);
                observer.observe(deps, { childList: true });
            }
            else if (document.body) {
                bodyObserver.observe(document.body, { childList: true });
            }
            else {
                bodyObserver.observe(document.documentElement, { childList: true });
            }
        }
        script(url) {
            return tagScript(url, this.timeout);
        }
        link(url) {
            return tagLink(url, this.timeout);
        }
        fetch(url, reloadCache = false) {
            if (reloadCache) {
                return fetchLoader(url, this.timeout, {
                    cache: 'reload',
                });
            }
            return fetchLoader(url, this.timeout);
        }
    }

    /**
     * Веб версия require.js
     * @author Кудрявцев И.С.
     */
    // @ts-ignore
    const globalEnv = globalThis;
    const DEFAULT_TIMEOUT = 30_000;
    const ONE_SECOND_IN_MS = 1000;
    const LIFETIME_CACHE_CDN_COOKIE = LIFETIME_FALLBACK_COOKIE * ONE_SECOND_IN_MS;
    const loaders = {
        wml,
        js,
        tmpl,
        css,
        font,
        i18n,
        json,
        text,
        html,
    };
    let lastCheckCookieCDN;
    /**
     * Проверяет, что экспорт это объект
     * @param exports
     */
    function isObject(exports) {
        return Object.getPrototypeOf(exports) === Object.prototype;
    }
    function enableBundles() {
        const cookie = document.cookie.match(/(?:^|;)\s*disableBundles\s*=\s*([^;]+)/)?.[1] || '';
        return !(cookie && cookie === 'true');
    }
    function getCDNCookie() {
        const cookie = document.cookie.match(/(?:^|;)\s*res_loader_cdn_idx\s*=\s*(\d+):::(.+?)(?:;|$)/);
        if (!cookie) {
            return 0;
        }
        const currentCDNDomains = getAllStaticDomains().join('&');
        if (currentCDNDomains !== cookie[2]) {
            document.cookie = 'res_loader_cdn_idx=; Path=/; Max-Age=0';
            return 0;
        }
        return Number(cookie[1]);
    }
    class WebRequire extends BaseRequire {
        constructor() {
            super();
            // TODO Нужно здесь, потомоу что Loader в констуркторе при обрботке зареганных ошибок смотрит в эту переменую.
            //  Быстрый фикс, но по надо подумать как сделать лушче
            // @ts-ignore
            globalEnv.requirejs = globalEnv.require = this.require.bind(this);
            // @ts-ignore
            globalEnv.requirejs.instance = this;
            const contents = globalEnv.contents || {};
            this.packedFilesRemoved = contents.packedFilesRemoved || false;
            this.loadableModules = new Map();
            this.processableModules = new Map();
            this.debugModules = this.buildDebugModules(document.cookie.match(/(?:^|;)\s*s3debug\s*=\s*([^;]+)/)?.[1] || '');
            this.currentNumberDomain = getCDNCookie();
            lastCheckCookieCDN = Date.now();
            if (globalEnv.wsConfig.reactMode === 'debug') {
                this.debugModules.add('React');
            }
            this.enableBundles = enableBundles();
            this.loadingTimeout = this.fixLoadingTimeoutForDebug(Object.keys(this.modules).length, globalEnv.wsConfig.moduleLoadingTimeout || DEFAULT_TIMEOUT);
            this.loader = new Loader(this.loadingTimeout);
            this.cache.set('require', globalEnv.requirejs);
            // TODO В старом биллинге сия штука true. Не понятно, действительно нужно ли оно там.
            this.compatibleMode =
                window.location.href.indexOf('withoutLayout') === -1 &&
                    globalEnv.wsConfig.compatible !== false;
        }
        /**
         * Увеличивает базовый таймаует по количеству дебажных модулей.
         * @param modules Количество всех модулей
         */
        fixLoadingTimeoutForDebug(modules, timeout) {
            if (this.debugModules.size === 0) {
                return timeout;
            }
            if (this.debugModules.size === modules) {
                return timeout * 2;
            }
            const half = Math.floor(modules / 2);
            if (this.debugModules.size < half) {
                return timeout;
            }
            const oneModuleTime = timeout / half;
            const dbgModules = this.debugModules.size - half;
            return Math.floor(timeout + oneModuleTime * dbgModules);
        }
        getDebugModules() {
            return this.debugModules;
        }
        getNumberStaticDomain() {
            const now = Date.now();
            // Раз в час нужно перевычиать куку, потому она живёт один час,
            // а значит она могла истечь и мы должны вернутся на основной домен.
            if (now - lastCheckCookieCDN > LIFETIME_CACHE_CDN_COOKIE) {
                const cdnNum = getCDNCookie();
                this.currentNumberDomain = cdnNum;
                lastCheckCookieCDN = now;
                return cdnNum;
            }
            return this.currentNumberDomain;
        }
        enableRtlDirection() {
            return document.body?.dir === 'rtl';
        }
        /**
         * Загрузить модули по имени дефайна
         * @param fileInfo Информация о модуле.
         */
        async loadModuleByDefineName(fullName, defineName) {
            const loaderName = this.getLoaderName(defineName);
            let exports = DEFINE_MODULE;
            if (!this.definedMap.has(defineName)) {
                try {
                    const modulePath = this.getModulePath(defineName);
                    exports = await this.loadModule(defineName, loaderName, modulePath);
                }
                catch (err) {
                    this.processableModules.delete(defineName);
                    return this.injectCache(defineName, err, this.ignoreLoadError(fullName));
                }
                finally {
                    this.loadableModules.delete(defineName);
                }
            }
            try {
                if (exports === DEFINE_MODULE) {
                    exports = await this.getExportsFromDefine(defineName);
                }
                if (loaderName === 'js' && exports && this.isOriginJS(defineName)) {
                    injectModuleName(exports, defineName, isObject);
                }
                for (const callback of this.listenerOnLoad) {
                    callback(defineName, exports);
                }
                this.cache.set(defineName, exports);
                this.definedMap.delete(defineName);
                return exports;
            }
            catch (err) {
                this.injectErrorCache(defineName, err);
                throw err;
            }
            finally {
                this.processableModules.delete(defineName);
            }
        }
        injectErrorCache(name, error) {
            if (RequireError.isRequireError(error)) {
                if (error.type === 'load' &&
                    error.origin instanceof FetchError &&
                    error.origin.code === NOT_FOUND_CODE) {
                    this.errorsCache.set(name, error);
                }
            }
        }
        /**
         * Обработать запрашиваемый модуль
         * @param fullName Полное имя запрашиваемого модуля
         * @param defineName
         */
        async loadModuleByFullName(fullName, defineName) {
            let getExports = this.processableModules.get(defineName);
            if (!getExports) {
                getExports = this.loadModuleByDefineName(fullName, defineName);
                this.processableModules.set(defineName, getExports);
            }
            try {
                const exports = await getExports;
                return this.extractChain(exports, fullName);
            }
            catch (err) {
                throw err;
            }
            finally {
                this.processableModules.delete(fullName);
            }
        }
        loadModule(defineName, loaderName, modulePath) {
            let loadPromise = this.loadableModules.get(defineName);
            if (!loadPromise) {
                const moduleInfo = this.modules[this.getRootDir(modulePath)];
                if (this.enableBundles && moduleInfo && moduleInfo.hasBundles) {
                    loadPromise = bundleLoader(defineName, modulePath, loaderName, this, loaders[loaderName]);
                }
                else {
                    loadPromise = loaders[loaderName](defineName, modulePath, this);
                }
                this.loadableModules.set(defineName, loadPromise);
            }
            return loadPromise;
        }
        /**
         * Получения экпорта модуля
         */
        async getExportsFromDefine(defineName) {
            try {
                //@ts-ignore
                const [deps, callback] = this.definedMap.get(defineName);
                if (deps.length === 0) {
                    return this.executeCallback(defineName, callback);
                }
                // Необходма для того чтобы require смог разрещить относительные пути.
                this.currentModule = defineName;
                return this.executeCallback(defineName, callback, await this.require(deps), deps);
            }
            catch (err) {
                if (RequireError.isRequireError(err)) {
                    throw err;
                }
                throw new RequireError(`Failed to execute callback function for module "${defineName}".`, {
                    cause: err,
                    type: 'Executing callback',
                });
            }
        }
        load(fullName) {
            let promise = this.processableModules.get(fullName);
            if (promise) {
                return promise;
            }
            const defineName = this.getDefineName(fullName);
            promise =
                fullName === defineName
                    ? this.loadModuleByDefineName(fullName, defineName)
                    : this.loadModuleByFullName(fullName, defineName);
            this.processableModules.set(fullName, promise);
            return promise;
        }
        require(moduleNames, successCallback, errorCallback) {
            // Если передали только имя модуля, то пытемся извлечь, его из кеша, если не получиться выкидываем ошмбку.
            if (typeof moduleNames === 'string') {
                const normalizeName = this.normalizeName(moduleNames);
                const value = this.extractCache(normalizeName);
                if (value !== NO_CACHE) {
                    return value;
                }
                const err = this.extractErrorCache(normalizeName);
                if (err) {
                    throw err;
                }
                throw new RequireError(`Module ${normalizeName} has not been loaded. Use require([])`, {
                    type: 'SyncReqForNotLoaded',
                });
            }
            const promises = [];
            const errors = new Set();
            let allGotFromCache = true;
            for (const moduleName of moduleNames || []) {
                // TODO Это полный дурдом, но оригинальый require умеет обрабатывать [''] и [undefined] и [function].
                //  Пока что такой кейс всплалыл moduleStub и в старых демках, но фиг знает где оно ещё всплывёт,
                //  поэтому придёться поддержать сия кейс. Но надо будет это спиливать.
                if (!(moduleName && typeof moduleName === 'string')) {
                    promises.push(undefined);
                    continue;
                }
                const normalizeName = this.normalizeName(moduleName);
                try {
                    const value = this.extractCache(normalizeName);
                    if (value !== NO_CACHE) {
                        promises.push(value);
                        continue;
                    }
                }
                catch (cacheError) {
                    errors.add(cacheError);
                    continue;
                }
                const err = this.extractErrorCache(normalizeName);
                if (err) {
                    errors.add(err);
                    continue;
                }
                allGotFromCache = false;
                if (this.downloadBlocked) {
                    errors.add(new RequireError(this.downloadBlocked, { type: 'Block' }));
                }
                else {
                    promises.push(this.load(normalizeName));
                }
            }
            // Если все запрашиваемые модули были извелечены из кеша,
            // вызываем синхроно колбеки, чтобы отдать модули, как можно быстрее.
            if (allGotFromCache) {
                if (typeof successCallback === 'function') {
                    return this.fireCallbacks(promises, errors, successCallback, errorCallback);
                }
                return this.firePromise(promises, errors);
            }
            if (typeof successCallback === 'function') {
                this.processLoadingPromises(promises, errors)
                    .then(([returnValues, returnErrors]) => {
                    this.fireCallbacks(returnValues, returnErrors, successCallback, errorCallback);
                })
                    .catch((err) => {
                    errorCallback?.(err);
                });
            }
            else {
                return this.processLoadingPromises(promises, errors).then(([returnValues, returnErrors]) => {
                    return this.firePromise(returnValues, returnErrors);
                });
            }
        }
        /**
         * Обрабатывает промисы по загрузке модулей.
         * @param promises Список промисов
         * @param errors Список ошибок
         */
        async processLoadingPromises(promises, errors) {
            const result = await Promise.allSettled(promises);
            const returnValues = [];
            const returnErrors = new Set(errors);
            for (const res of result) {
                if (res.status === 'fulfilled') {
                    returnValues.push(res.value);
                }
                else {
                    returnErrors.add(res.reason);
                }
            }
            return [returnValues, returnErrors];
        }
        defineLoadedLink(link) {
            const url = new URL(link.href);
            const path = url.pathname;
            // Есть css который запрашиваются с БЛ GET запросом, например темы. Их надо игнорировать. Нас интересует только статика.
            if (path.endsWith('.css') &&
                (path.startsWith(this.staticsRoot) || path.startsWith(this.cdnRoot))) {
                const defineName = `css!${this.getModulePathFromUrl(url)}`;
                this.define(defineName, [], () => null);
            }
        }
        detectAnonymousModule(url) {
            const src = url || document.currentScript?.src;
            if (src) {
                return this.getModulePathFromUrl(new URL(src, location.href));
            }
            throw Error('Unable to identify anonymous module');
        }
    }
    /**
     * Глоабльаня функция для иницилизации веб require в глобальном окружение.
     */
    // @ts-ignore
    globalEnv.initRequire = () => {
        const localRequire = new WebRequire();
        // TODO совместимость со старым require. Используем этот флаг, чтобы отрубить патч define-а в config.ts.
        //  Удалить когда перепишем config.ts, а сделаем мы это, когда включим новый require и на сервере.
        globalEnv.requirejs.isNewRequire = true;
        // @ts-ignore
        globalEnv.define = localRequire.define.bind(localRequire);
        globalEnv.define.amd = true;
        // @ts-ignore
        globalEnv.defineFeature = localRequire.defineFeature.bind(localRequire);
        globalEnv.requirejs.defined = localRequire.defined.bind(localRequire);
        globalEnv.requirejs.undef = localRequire.undef.bind(localRequire);
        // TODO совместимость со старым require. Удалить когда переедм везде на новый.
        globalEnv.requirejs.toUrl = (url) => {
            const resourceRoot = globalEnv.wsConfig.resourceRoot || '/resources/';
            const name = url.startsWith(resourceRoot) ? url.replace(resourceRoot, '') : url;
            const splitName = name.split('.');
            const ext = splitName.pop();
            const path = splitName.join('.');
            return localRequire.buildUrl(path, ext);
        };
        // TODO совместимость со старым require. Удалить когда переедм везде на новый.
        globalEnv.requirejs.config = () => {
            return globalEnv.requirejs;
        };
        // TODO совместимость со старым require. Удалить когда переедм везде на новый.
        globalEnv.requirejs.onError = (err) => {
            throw err;
        };
        globalEnv.requirejs.ready = true;
        if (globalEnv.preRequiredFeatures) {
            for (const defineArgs of globalEnv.preRequiredFeatures) {
                localRequire.defineFeature(...defineArgs);
            }
            globalEnv.preRequiredFeatures.clear();
        }
        if (globalEnv.preDefineModules) {
            for (const [defineArgs, url] of globalEnv.preDefineModules) {
                if (typeof defineArgs[0] !== 'string') {
                    const name = localRequire.detectAnonymousModule(url);
                    defineArgs.unshift(name);
                    localRequire.define(...defineArgs);
                }
                else {
                    localRequire.define(...defineArgs);
                }
            }
            globalEnv.preDefineModules.clear();
        }
        localRequire.loader.detectLinks(localRequire.defineLoadedLink.bind(localRequire));
        if (globalEnv.preRequiredModules) {
            for (const argsRequire of globalEnv.preRequiredModules) {
                localRequire.require(...argsRequire);
            }
            globalEnv.preRequiredModules.clear();
        }
        const hotReloadCookies = document.cookie.match(/(?:^|;)\s*s3HotReload\s*=\s*([^;]+)/)?.[1] || '';
        // если задана кука s3HotReload, нам необходимо загрузить клиентский hot reload на страницу.
        if (hotReloadCookies) {
            localRequire.require(['HotReload/eventStream/client/runner']);
        }
    };

    return WebRequire;

})();
