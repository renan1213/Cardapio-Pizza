# Cardapio-Pizza

Site estático da Brasa Pizza, com os oito sabores da casa, montagem personalizada e sacola. Extraia a pasta completa e abra `index.html`. As fontes e imagens estão no pacote.

## Revisão do projeto

A base desta edição é o commit `3afc75d` da branch `main` de `renan1213/Cardapio-Pizza`. O projeto usa HTML, CSS e JavaScript, sem etapa de compilação. Foram preservados os sabores, os preços e as imagens do cardápio.

- **Abertura.** O veludo tem ilustrações douradas de pizza, tomate, cogumelos, manjericão e trigo, além de uma barra xadrez. A cortina usa uma das três estampas em `img` conforme a proporção da tela. A versão para celular traz as pizzas bordadas na parte inferior e as versões para tablet e computador usam as laterais. Cada palavra fica dentro de seu painel em `index.html`. O acabamento dourado e o movimento de abertura ficam em `intro.css`. O nome continua editável sem alterar a imagem.
- **Encaixe da pizza.** A abertura anterior criava uma cópia fixa da Margherita. Agora a própria pizza da caixa gira abaixo da marca e termina na posição do carrossel, recalculada por `intro.js` quando a tela muda de tamanho. Ao rever a sequência, a pizza acompanha o sabor selecionado.
- **Preparo.** A classe usada para a frente da caixa também atingia a imagem ativa da seção de preparo. O estilo da caixa agora se aplica apenas à parede frontal da embalagem.
- **Navegação.** O carrossel responde a setas, miniaturas, rolagem e arrasto. A animação de preparo pausa se o visitante escolher uma etapa. A configuração de redução de movimento mantém a ordem da abertura.

## Pedidos

Em `app.js`, o campo `phone` está vazio. O cliente ainda precisa escolher o contato no WhatsApp. Confira os preços dos quatro sabores adicionais e veja os detalhes em `LEIA-ME.txt`.

## Verificações

Os testes com eventos simulados cobriram a abertura, a repetição, o modo com movimento reduzido, as trocas de sabor, os doze ingredientes, o forno e o subtotal. Também foram conferidos os caminhos dos recursos e a integridade das imagens. O envio de pedidos reais ficou fora dos testes.
