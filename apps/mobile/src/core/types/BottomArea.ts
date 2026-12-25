/** Um pedaço do pé da tela em foco, que o aviso não pode cobrir. */
export interface IBottomArea {
  /** `bar`: a barra de navegação, medida do pé da janela, com o recuo do sistema. `button`: o botão flutuante. */
  kind: 'bar' | 'button';
  /** Em dp. A do botão conta do que está embaixo dele (a barra ou o recuo do sistema) até o topo dele. */
  height: number;
}
