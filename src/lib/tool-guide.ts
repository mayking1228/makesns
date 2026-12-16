/** Long-form help shown under a tool: what it is for, steps, tips and questions. Written per language and per tool, never shared between pages. */
export type ToolGuide={uses:{title:string;items:[string,string][]};how?:{title:string;steps:string[]};tips:{title:string;items:string[]};faq:{title:string;items:[string,string][]}};
