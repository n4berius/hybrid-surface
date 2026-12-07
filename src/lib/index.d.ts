type Content = Node | string;
type Attributes = Record<string, string | number | boolean | null | undefined>;

export interface MenuAction {
  label: string;
  run?: () => void;
  disabled?: boolean;
  separatorBefore?: boolean;
}
export interface NavigationLink {
  label: string;
  href: string;
  current?: boolean;
}
export interface ProgressControl {
  node: HTMLDivElement;
  control: HTMLProgressElement;
}

export function dropdown(label: string, items: readonly string[], onSelect?: (value: string) => void): HTMLDivElement;
export function actionMenu(label: string, actions: readonly MenuAction[]): HTMLDivElement;
export function navigationBar(label: string, links: readonly NavigationLink[]): HTMLElement;
export function panelToggle(trigger: HTMLElement, panel: HTMLElement, expanded?: boolean): (open: boolean) => void;
export function workspaceRail(trigger: HTMLElement, panel: HTMLElement, expanded?: boolean): (open: boolean) => void;
export function popover(trigger: HTMLButtonElement | HTMLInputElement, panel: HTMLElement): HTMLDivElement;
export function button(text: Content, onClick?: (event: MouseEvent) => void, finish?: string): HTMLButtonElement;
export function field(label: string, control: HTMLElement): HTMLLabelElement;
export function input(attributes?: Attributes): HTMLInputElement;
export function textarea(attributes?: Attributes): HTMLTextAreaElement;
export function select(options: readonly string[], value?: string): HTMLSelectElement;
export function toggle(label: string, checked?: boolean): HTMLLabelElement;
export function checkbox(label: string, checked?: boolean): HTMLLabelElement;
export function radios(label: string, options: readonly string[], selected?: string): HTMLFieldSetElement;
export function slider(label: string, value?: number): HTMLDivElement;
export function badge(label: string, tone?: string): HTMLElement;
export function avatars(names: readonly string[]): HTMLDivElement;
export function notice(title: string, message: string): HTMLDivElement;
export function progress(label: string, value?: number): ProgressControl;
export function disclosure(label: string, content: Content): HTMLDetailsElement;
export function tabs(label: string, items: ReadonlyArray<readonly [string, Content]>): HTMLDivElement;
export function dialog(triggerText: string, title: string, description: string, ...content: Content[]): HTMLDivElement;
export function tooltip(label: string, description: string): HTMLDivElement;
