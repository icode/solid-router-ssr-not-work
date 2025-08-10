export interface Authority {
    host: string;
    port: number;
}

interface Context {
    /**
     * 渲染ID
     */
    renderId: string;

    /**
     * 写入响应体
     * @param chunk
     */
    write(chunk: string): void;

    /**
     * 结束请求响应
     */
    end(): void;

    /**
     * 静态资源完整字符串数组，直接注入到 <head>
     */
    assets(): string[];

    /**
     * 脚本完整字符串数组，直接注入到 <body>
     */
    scripts(): string[];

    /**
     * 获取请求头
     * @param name
     */
    header(name: string): string | null;

    /**
     * 判断是否是SSL请求
     */
    isSSL(): boolean

    /**
     * 获取请求方法
     */
    method(): string;

    /**
     * 获取请求路径
     */
    path(): string;

    /**
     * 获取查询参数
     */
    query(): string | null;

    /**
     * 获取请求Authority
     */
    authority(): Authority | null

    /**
     * 获取请求资源URI
     */
    resource(): string;

    /**
     * 获取请求完整URL
     */
    url(): string;

    /**
     * 获取请求cookie
     */
    cookies(): Record<string, string>;

    /**
     * 设置响应cookie
     * @param name Cookie 名称
     * @param value Cookie 值
     * @param maxAge 设置此cookie的最大使用时间（秒）。如果指定年龄为0，浏览器将自动删除此cookie，因为它将立即过期。如果指定了MIN_VALUE，则关闭浏览器时将删除此cookie。如果您不设置此项，cookie将是会话cookie，并在浏览器关闭时被删除。
     * @param path Cookie 路径，默认 "/"
     * @param isHttpOnly 是否仅通过 HTTP 协议传输，默认 true
     */
    setCookie(name: string, value: string, maxAge?: number, path?: string, isHttpOnly?: boolean): void;

    /**
     * 获取请求头
     */
    headers(): Record<string, string>;

    /**
     * 设置响应头
     * @param name
     * @param value
     */
    setHeader(name: string, value: string): void;

    /**
     * 获取环境变量
     */
    env(): Record<string, string>;

    /**
     * 日志记录
     * @param level
     * @param msg
     */
    log(level: "trace" | "debug" | "warn" | "error" | string, msg: string): void;
}

export default Context;