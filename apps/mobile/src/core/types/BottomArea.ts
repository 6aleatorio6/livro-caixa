/** Um pedaço do pé da tela em foco, que o aviso não pode cobrir: a barra de navegação ou o botão flutuante. */
export interface IBottomArea {
  /** Em dp, sem o recuo do sistema, que o aviso soma uma vez. As áreas se empilham: a do botão começa onde a barra acaba. */
  height: number;
}
