"use strict";
// Romanzza Montagem em outros idiomas (30/11/2026): pedido de EXPORTAÇÃO abre na língua do país do pedido (o agente grava
// "idioma" no modelo: "es", "en" ou "pt-PT"). Sem pedido, vale o idioma do celular. O montador pode trocar no seletor
// (fica salvo neste celular). A chave de cada texto é o próprio texto em português; {0}, {1}... são os valores.
// Só a tela do montador é traduzida (a apresentação do produto, no computador, fica em português).

const IDIOMAS = { "pt": "Português", "pt-PT": "Português (PT)", "es": "Español", "en": "English" };

const TXT = {
  es: {
    "Montagem": "Montaje",
    "Onde vai esta peça?": "¿Dónde va esta pieza?",
    "Ler etiqueta": "Leer etiqueta",
    "Ler outra etiqueta": "Leer otra etiqueta",
    "Toque em <strong>Ler etiqueta</strong>.": "Toque <strong>Leer etiqueta</strong>.",
    "Na primeira vez, toque em <strong>Permitir</strong> para usar a câmera.": "La primera vez, toque <strong>Permitir</strong> para usar la cámara.",
    "Aponte para o código de barras da <strong>etiqueta laranja</strong> da peça.": "Apunte al código de barras de la <strong>etiqueta naranja</strong> de la pieza.",
    "Colocar o ícone no celular": "Poner el ícono en el celular",
    "Feito por": "Hecho por",
    "Esconder portas": "Ocultar puertas",
    "Mostrar portas": "Mostrar puertas",
    "Centralizar": "Centrar",
    "Ver o ambiente todo": "Ver todo el ambiente",
    "Ver só o móvel": "Ver solo el mueble",
    "arraste para girar · pinça ou roda para zoom · toque numa peça": "arrastre para girar · pellizque o rueda para zoom · toque una pieza",
    "Toque numa peça ou leia uma etiqueta": "Toque una pieza o lea una etiqueta",
    "Leia a etiqueta laranja com a câmera do celular.": "Lea la etiqueta naranja con la cámara del celular.",
    "Este pedido chegou sem o projeto do Builder: mostramos a peça com as medidas e o desenho de produção; o lugar dela está no projeto da loja.":
      "Este pedido llegó sin el proyecto del Builder: mostramos la pieza con las medidas y el plano de producción; su lugar está en el proyecto de la tienda.",
    "Desenho da peça (o mesmo da etiqueta de produção)": "Plano de la pieza (el mismo de la etiqueta de producción)",
    "Detalhes da peça": "Detalles de la pieza",
    "Peças deste móvel": "Piezas de este mueble",
    "Peças deste conjunto": "Piezas de este conjunto",
    "Conjunto de {0} painéis soltos": "Conjunto de {0} paneles sueltos",
    "Painel alto: fica em pé, como lateral. {0} mm é a altura e {1} mm a profundidade. O lugar dele está na planta da loja.": "Panel alto: va de pie, como lateral. {0} mm es la altura y {1} mm la profundidad. Su lugar está en la planta de la tienda.",
    "Painel solto do ambiente, que monta junto com outros {0} painéis. O desenho acima é a POSIÇÃO DO PROJETO (Promob): cada painel no lugar em que a loja desenhou.": "Panel suelto del ambiente, que se monta junto con otros {0} paneles. El dibujo de arriba es la POSICIÓN DEL PROYECTO (Promob): cada panel en el lugar en que la tienda lo dibujó.",
    "Painel solto do ambiente, DEITADO, na posição do projeto (Promob). O lugar dele no ambiente está na planta da loja.": "Panel suelto del ambiente, ACOSTADO, en la posición del proyecto (Promob). Su lugar en el ambiente está en la planta de la tienda.",
    "Painel solto do ambiente, EM PÉ, na posição do projeto (Promob). O lugar dele no ambiente está na planta da loja.": "Panel suelto del ambiente, DE PIE, en la posición del proyecto (Promob). Su lugar en el ambiente está en la planta de la tienda.",
    " Posição tirada do projeto (Promob).": " Posición tomada del proyecto (Promob).",
    "Esta peça é de OUTRO MÓDULO do ambiente, não deste: o desenho mostra o lugar dela no projeto (Promob).": "Esta pieza es de OTRO MÓDULO del ambiente, no de este: el dibujo muestra su lugar en el proyecto (Promob).",
    "Painel solto do ambiente, que monta junto com outros {0} painéis. O desenho acima é a montagem PROVÁVEL, feita pelas medidas (o projeto não traz a posição): confira na planta da loja.": "Panel suelto del ambiente, que se monta junto con otros {0} paneles. El dibujo de arriba es el montaje PROBABLE, hecho por las medidas (el proyecto no trae la posición): verifique en la planta de la tienda.",
    "Painel solto do ambiente, desenhado no projeto junto com outros {0} painéis (lado a lado acima e na lista abaixo): eles montam juntos. A posição de cada um na parede ou no nicho está na planta da loja.": "Panel suelto del ambiente, dibujado en el proyecto junto con otros {0} paneles (uno al lado del otro arriba y en la lista abajo): se montan juntos. La posición de cada uno en la pared o en el nicho está en la planta de la tienda.",
    "Romanzza Montagem · tecnologia Agile Solution": "Romanzza Montaje · tecnología Agile Solution",
    "Aponte a câmera para o código de barras da etiqueta laranja.": "Apunte la cámara al código de barras de la etiqueta naranja.",
    "Ou digite o número (ex.: 0070584609)": "O escriba el número (ej.: 0070584609)",
    "Número da etiqueta": "Número de la etiqueta",
    "Abrir": "Abrir",
    "Fechar": "Cerrar",
    "Peça sem regra de posição ainda: veja os detalhes.": "Pieza sin regla de posición todavía: vea los detalles.",
    " Esta é a {0}ª de {1} peças iguais neste pedido.": " Es la {0}.ª de {1} piezas iguales en este pedido.",
    "Descrição": "Descripción", "Medida": "Medida", "Desenho": "Plano", "Código": "Código", "Peça Promob": "Pieza Promob", "Pedido": "Pedido",
    "Pedido não encontrado": "Pedido no encontrado",
    "Confira o link ou leia a etiqueta de novo.": "Revise el enlace o lea la etiqueta otra vez.",
    "Esta etiqueta é do conjunto “{0}”: as {1} peças dele estão marcadas.": "Esta etiqueta es del conjunto “{0}”: sus {1} piezas están marcadas.",
    "Etiqueta de “{0}”. É peça de GAVETA (lateral, fundo ou frente da gaveta): monte a gaveta com as outras peças dela e depois encaixe no móvel. O lugar da gaveta no móvel ainda não aparece aqui.":
      "Etiqueta de “{0}”. Es pieza de CAJÓN (lateral, fondo o frente del cajón): arme el cajón con sus otras piezas y después colóquelo en el mueble. El lugar del cajón en el mueble todavía no aparece aquí.",
    "Etiqueta de “{0}”. É ferragem ou acessório: não tem lugar no móvel.": "Etiqueta de “{0}”. Es herraje o accesorio: no tiene lugar en el mueble.",
    "Etiqueta do pedido {0} sem peça com desenho.": "Etiqueta del pedido {0} sin pieza con plano.",
    "Pedido {0} · {1}": "Pedido {0} · {1}",
    " · peça {0} de {1}": " · pieza {0} de {1}",
    "Leia a etiqueta da peça": "Lea la etiqueta de la pieza",
    "Ou toque numa etiqueta abaixo para simular a leitura.": "O toque una etiqueta abajo para simular la lectura.",
    "Etiqueta {0}": "Etiqueta {0}",
    "Assistência técnica · pedido {0}. A peça aparece no móvel do pedido original {1}.": "Asistencia técnica · pedido {0}. La pieza aparece en el mueble del pedido original {1}.",
    "Móveis dos pedidos {0}": "Muebles de los pedidos {0}",
    "Móveis do pedido {0}": "Muebles del pedido {0}",
    ", do mesmo projeto, para referência. As peças apagadas não são deste pedido.": ", del mismo proyecto, como referencia. Las piezas en gris no son de este pedido.",
    "Desenho {0} · toque para ampliar": "Plano {0} · toque para ampliar",
    "(sem 3D)": "(sin 3D)",
    "Consultando o desenho {0}…": "Consultando el plano {0}…",
    "Sem internet para consultar o desenho {0}.": "Sin internet para consultar el plano {0}.",
    "Não achei a peça do desenho {0}. Leia o código de barras ou digite o número da etiqueta.": "No encontré la pieza del plano {0}. Lea el código de barras o escriba el número de la etiqueta.",
    "Consultando a etiqueta {0}…": "Consultando la etiqueta {0}…",
    "Sem internet para consultar a etiqueta {0}.": "Sin internet para consultar la etiqueta {0}.",
    "Etiqueta {0} ainda não está no sistema. Se o pedido é novo, tente de novo em alguns minutos.": "La etiqueta {0} todavía no está en el sistema. Si el pedido es nuevo, intente de nuevo en unos minutos.",
    "Não consegui consultar a etiqueta {0} agora. Confira a internet e leia de novo.": "No pude consultar la etiqueta {0} ahora. Revise internet y lea otra vez.",
    "Aponte a câmera para o código da etiqueta (barras, QR ou DataMatrix).": "Apunte la cámara al código de la etiqueta (barras, QR o DataMatrix).",
    "Essa etiqueta já está aberta. Aponte para a próxima.": "Esa etiqueta ya está abierta. Apunte a la siguiente.",
    "Lido: {0}": "Leído: {0}",
    "Não consegui abrir a câmera ({0}). Digite o número da etiqueta abaixo.": "No pude abrir la cámara ({0}). Escriba el número de la etiqueta abajo.",
    "Para deixar o ícone no iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.": "Para dejar el ícono en el iPhone: toque Compartir y después “Agregar a inicio”.",
    "Móvel {0}": "Mueble {0}",
    "Peça do ambiente {0}": "Pieza del ambiente {0}",
    "Idioma": "Idioma",
  },
  en: {
    "Montagem": "Assembly",
    "Onde vai esta peça?": "Where does this part go?",
    "Ler etiqueta": "Scan label",
    "Ler outra etiqueta": "Scan another label",
    "Toque em <strong>Ler etiqueta</strong>.": "Tap <strong>Scan label</strong>.",
    "Na primeira vez, toque em <strong>Permitir</strong> para usar a câmera.": "The first time, tap <strong>Allow</strong> to use the camera.",
    "Aponte para o código de barras da <strong>etiqueta laranja</strong> da peça.": "Point at the barcode on the part’s <strong>orange label</strong>.",
    "Colocar o ícone no celular": "Add the icon to your phone",
    "Feito por": "Made by",
    "Esconder portas": "Hide doors",
    "Mostrar portas": "Show doors",
    "Centralizar": "Center",
    "Ver o ambiente todo": "See the whole room",
    "Ver só o móvel": "See only this cabinet",
    "arraste para girar · pinça ou roda para zoom · toque numa peça": "drag to rotate · pinch or scroll to zoom · tap a part",
    "Toque numa peça ou leia uma etiqueta": "Tap a part or scan a label",
    "Leia a etiqueta laranja com a câmera do celular.": "Scan the orange label with your phone camera.",
    "Este pedido chegou sem o projeto do Builder: mostramos a peça com as medidas e o desenho de produção; o lugar dela está no projeto da loja.":
      "This order came without the Builder project: we show the part with its measurements and production drawing; its place is in the store’s project.",
    "Desenho da peça (o mesmo da etiqueta de produção)": "Part drawing (the same as on the production label)",
    "Detalhes da peça": "Part details",
    "Peças deste móvel": "Parts of this cabinet",
    "Peças deste conjunto": "Parts of this set",
    "Conjunto de {0} painéis soltos": "Set of {0} loose panels",
    "Painel alto: fica em pé, como lateral. {0} mm é a altura e {1} mm a profundidade. O lugar dele está na planta da loja.": "Tall panel: it stands upright, as a side panel. {0} mm is the height and {1} mm the depth. Its place is in the store's floor plan.",
    "Painel solto do ambiente, que monta junto com outros {0} painéis. O desenho acima é a POSIÇÃO DO PROJETO (Promob): cada painel no lugar em que a loja desenhou.": "Loose room panel, installed together with {0} other panels. The drawing above is the PROJECT POSITION (Promob): each panel where the store drew it.",
    "Painel solto do ambiente, DEITADO, na posição do projeto (Promob). O lugar dele no ambiente está na planta da loja.": "Loose room panel, LYING FLAT, in the project position (Promob). Its place in the room is on the store's floor plan.",
    "Painel solto do ambiente, EM PÉ, na posição do projeto (Promob). O lugar dele no ambiente está na planta da loja.": "Loose room panel, STANDING, in the project position (Promob). Its place in the room is on the store's floor plan.",
    " Posição tirada do projeto (Promob).": " Position taken from the project (Promob).",
    "Esta peça é de OUTRO MÓDULO do ambiente, não deste: o desenho mostra o lugar dela no projeto (Promob).": "This part belongs to ANOTHER MODULE of the room, not this one: the drawing shows its place in the project (Promob).",
    "Painel solto do ambiente, que monta junto com outros {0} painéis. O desenho acima é a montagem PROVÁVEL, feita pelas medidas (o projeto não traz a posição): confira na planta da loja.": "Loose room panel, installed together with {0} other panels. The drawing above is the LIKELY assembly, worked out from the measurements (the project has no position): check the store's floor plan.",
    "Painel solto do ambiente, desenhado no projeto junto com outros {0} painéis (lado a lado acima e na lista abaixo): eles montam juntos. A posição de cada um na parede ou no nicho está na planta da loja.": "Loose room panel, drawn in the project together with {0} other panels (side by side above and in the list below): they are installed together. The position of each one on the wall or in the niche is in the store's floor plan.",
    "Romanzza Montagem · tecnologia Agile Solution": "Romanzza Assembly · technology by Agile Solution",
    "Aponte a câmera para o código de barras da etiqueta laranja.": "Point the camera at the barcode on the orange label.",
    "Ou digite o número (ex.: 0070584609)": "Or type the number (e.g. 0070584609)",
    "Número da etiqueta": "Label number",
    "Abrir": "Open",
    "Fechar": "Close",
    "Peça sem regra de posição ainda: veja os detalhes.": "No position rule for this part yet: see the details.",
    " Esta é a {0}ª de {1} peças iguais neste pedido.": " This is part {0} of {1} identical parts in this order.",
    "Descrição": "Description", "Medida": "Size", "Desenho": "Drawing", "Código": "Code", "Peça Promob": "Promob part", "Pedido": "Order",
    "Pedido não encontrado": "Order not found",
    "Confira o link ou leia a etiqueta de novo.": "Check the link or scan the label again.",
    "Esta etiqueta é do conjunto “{0}”: as {1} peças dele estão marcadas.": "This label belongs to the set “{0}”: its {1} parts are highlighted.",
    "Etiqueta de “{0}”. É peça de GAVETA (lateral, fundo ou frente da gaveta): monte a gaveta com as outras peças dela e depois encaixe no móvel. O lugar da gaveta no móvel ainda não aparece aqui.":
      "Label for “{0}”. This is a DRAWER part (drawer side, bottom or front): assemble the drawer with its other parts, then fit it into the cabinet. The drawer’s place in the cabinet is not shown here yet.",
    "Etiqueta de “{0}”. É ferragem ou acessório: não tem lugar no móvel.": "Label for “{0}”. This is hardware or an accessory: it has no place in the cabinet.",
    "Etiqueta do pedido {0} sem peça com desenho.": "Label from order {0} with no part drawing.",
    "Pedido {0} · {1}": "Order {0} · {1}",
    " · peça {0} de {1}": " · part {0} of {1}",
    "Leia a etiqueta da peça": "Scan the part’s label",
    "Ou toque numa etiqueta abaixo para simular a leitura.": "Or tap a label below to simulate a scan.",
    "Etiqueta {0}": "Label {0}",
    "Assistência técnica · pedido {0}. A peça aparece no móvel do pedido original {1}.": "Service order {0}. The part is shown in the cabinet of the original order {1}.",
    "Móveis dos pedidos {0}": "Cabinets from orders {0}",
    "Móveis do pedido {0}": "Cabinets from order {0}",
    ", do mesmo projeto, para referência. As peças apagadas não são deste pedido.": ", same project, for reference. Greyed-out parts are not from this order.",
    "Desenho {0} · toque para ampliar": "Drawing {0} · tap to enlarge",
    "(sem 3D)": "(no 3D)",
    "Consultando o desenho {0}…": "Looking up drawing {0}…",
    "Sem internet para consultar o desenho {0}.": "No internet to look up drawing {0}.",
    "Não achei a peça do desenho {0}. Leia o código de barras ou digite o número da etiqueta.": "Couldn’t find the part for drawing {0}. Scan the barcode or type the label number.",
    "Consultando a etiqueta {0}…": "Looking up label {0}…",
    "Sem internet para consultar a etiqueta {0}.": "No internet to look up label {0}.",
    "Etiqueta {0} ainda não está no sistema. Se o pedido é novo, tente de novo em alguns minutos.": "Label {0} is not in the system yet. If the order is new, try again in a few minutes.",
    "Não consegui consultar a etiqueta {0} agora. Confira a internet e leia de novo.": "Couldn’t look up label {0} right now. Check your internet and scan again.",
    "Aponte a câmera para o código da etiqueta (barras, QR ou DataMatrix).": "Point the camera at the label code (barcode, QR or DataMatrix).",
    "Essa etiqueta já está aberta. Aponte para a próxima.": "That label is already open. Point at the next one.",
    "Lido: {0}": "Read: {0}",
    "Não consegui abrir a câmera ({0}). Digite o número da etiqueta abaixo.": "Couldn’t open the camera ({0}). Type the label number below.",
    "Para deixar o ícone no iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.": "To keep the icon on your iPhone: tap Share, then “Add to Home Screen”.",
    "Móvel {0}": "Cabinet {0}",
    "Peça do ambiente {0}": "Room part {0}",
    "Idioma": "Language",
  },
  // Portugal: o português do Brasil com os termos de lá
  "pt-PT": {
    "Colocar o ícone no celular": "Colocar o ícone no telemóvel",
    "Na primeira vez, toque em <strong>Permitir</strong> para usar a câmera.": "Na primeira vez, toque em <strong>Permitir</strong> para usar a câmara.",
    "arraste para girar · pinça ou roda para zoom · toque numa peça": "arraste para rodar · pinça ou roda para zoom · toque numa peça",
    "Leia a etiqueta laranja com a câmera do celular.": "Leia a etiqueta laranja com a câmara do telemóvel.",
    "Aponte a câmera para o código de barras da etiqueta laranja.": "Aponte a câmara para o código de barras da etiqueta laranja.",
    "Ou digite o número (ex.: 0070584609)": "Ou escreva o número (ex.: 0070584609)",
    "Consultando o desenho {0}…": "A consultar o desenho {0}…",
    "Consultando a etiqueta {0}…": "A consultar a etiqueta {0}…",
    "Não achei a peça do desenho {0}. Leia o código de barras ou digite o número da etiqueta.": "Não encontrei a peça do desenho {0}. Leia o código de barras ou escreva o número da etiqueta.",
    "Etiqueta {0} ainda não está no sistema. Se o pedido é novo, tente de novo em alguns minutos.": "A etiqueta {0} ainda não está no sistema. Se a encomenda é nova, tente outra vez daqui a alguns minutos.",
    "Não consegui consultar a etiqueta {0} agora. Confira a internet e leia de novo.": "Não foi possível consultar a etiqueta {0}. Verifique a internet e leia outra vez.",
    "Aponte a câmera para o código da etiqueta (barras, QR ou DataMatrix).": "Aponte a câmara para o código da etiqueta (barras, QR ou DataMatrix).",
    "Não consegui abrir a câmera ({0}). Digite o número da etiqueta abaixo.": "Não foi possível abrir a câmara ({0}). Escreva o número da etiqueta abaixo.",
    "Para deixar o ícone no iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.": "Para deixar o ícone no iPhone: toque em Partilhar e depois em “Adicionar ao ecrã principal”.",
    "Pedido não encontrado": "Encomenda não encontrada",
    "Pedido {0} · {1}": "Encomenda {0} · {1}",
    "Pedido": "Encomenda",
    " Esta é a {0}ª de {1} peças iguais neste pedido.": " Esta é a {0}.ª de {1} peças iguais nesta encomenda.",
    "Etiqueta do pedido {0} sem peça com desenho.": "Etiqueta da encomenda {0} sem peça com desenho.",
    "Assistência técnica · pedido {0}. A peça aparece no móvel do pedido original {1}.": "Assistência técnica · encomenda {0}. A peça aparece no móvel da encomenda original {1}.",
    "Móveis dos pedidos {0}": "Móveis das encomendas {0}",
    "Móveis do pedido {0}": "Móveis da encomenda {0}",
    ", do mesmo projeto, para referência. As peças apagadas não são deste pedido.": ", do mesmo projeto, para referência. As peças a cinzento não são desta encomenda.",
    "Este pedido chegou sem o projeto do Builder: mostramos a peça com as medidas e o desenho de produção; o lugar dela está no projeto da loja.":
      "Esta encomenda chegou sem o projeto do Builder: mostramos a peça com as medidas e o desenho de produção; o lugar dela está no projeto da loja.",
  },
};

// "onde vai" que o agente escreve (GeradorMontagem / FoccoMontagem), frase por frase
const ONDE = {
  es: {
    "Lado ESQUERDO do móvel (olhando de frente). Ranhura e furação para dentro.": "Lado IZQUIERDO del mueble (mirando de frente). Ranura y perforaciones hacia adentro.",
    "Lado DIREITO do móvel (olhando de frente). Ranhura e furação para dentro.": "Lado DERECHO del mueble (mirando de frente). Ranura y perforaciones hacia adentro.",
    "Lateral do móvel. Ranhura e furação para dentro.": "Lateral del mueble. Ranura y perforaciones hacia adentro.",
    "Lateral do MEIO: separa os vãos do móvel.": "Lateral del MEDIO: separa los huecos del mueble.",
    "Base de BAIXO de um dos vãos, entre as laterais.": "Base INFERIOR de uno de los huecos, entre los laterales.",
    "Base de BAIXO do móvel, entre as laterais.": "Base INFERIOR del mueble, entre los laterales.",
    "Base de CIMA de um dos vãos, entre as laterais.": "Base SUPERIOR de uno de los huecos, entre los laterales.",
    "Base de CIMA (teto) do móvel, entre as laterais.": "Base SUPERIOR (techo) del mueble, entre los laterales.",
    "Travessa em CIMA, entre as laterais (uma na frente, outra atrás).": "Travesaño ARRIBA, entre los laterales (uno adelante, otro atrás).",
    "Prateleira DENTRO do móvel, sobre suportes, recuada da frente. A altura é aproximada.": "Estante DENTRO del mueble, sobre soportes, retirada del frente. La altura es aproximada.",
    "Rodapé EMBAIXO, na frente, sob a base.": "Zócalo ABAJO, al frente, bajo la base.",
    "FUNDO do móvel, encaixado na ranhura das laterais e das bases.": "FONDO del mueble, encajado en la ranura de los laterales y las bases.",
    "Painel de FUNDO do móvel ({0} mm), na parte de trás, entre as laterais.": "Panel de FONDO del mueble ({0} mm), en la parte de atrás, entre los laterales.",
    "Divisória VERTICAL dentro do vão.": "División VERTICAL dentro del hueco.",
    "PORTA na frente do móvel. A ordem das portas é aproximada.": "PUERTA al frente del mueble. El orden de las puertas es aproximado.",
    "FRENTE de gaveta, na frente do móvel. A ordem é aproximada.": "FRENTE de cajón, al frente del mueble. El orden es aproximado.",
    "Painel que vai ATRÁS da frente de gaveta de mesma medida.": "Panel que va DETRÁS del frente de cajón de la misma medida.",
    "Painel FIXO dentro do vão do móvel da mesma largura (fecha o nicho). A altura é aproximada: confira no projeto.": "Panel FIJO dentro del hueco del mueble del mismo ancho (cierra el nicho). La altura es aproximada: verifique en el proyecto.",
    "Peça do AMBIENTE, não faz parte de um móvel. O lugar dela (parede, nicho, painel) está no projeto da loja.": "Pieza del AMBIENTE, no forma parte de un mueble. Su lugar (pared, nicho, panel) está en el proyecto de la tienda.",
    "BASE entre as laterais. Em baixo ou em cima: o Focco não diz, confira a furação no desenho.": "BASE entre los laterales. Abajo o arriba: el sistema no lo indica, verifique las perforaciones en el plano.",
    "Componente da PORTA (quadro, travessa ou vidro): vai montado nela, no lugar destacado.": "Componente de la PUERTA (marco, travesaño o vidrio): va montado en ella, en el lugar destacado.",
    "Componente da FRENTE (quadro, travessa ou vidro): vai montado nela, no lugar destacado.": "Componente del FRENTE (marco, travesaño o vidrio): va montado en él, en el lugar destacado.",
    "GAVETA: monte a caixa (laterais, contra-frentes e fundo) e encaixe nas corrediças, no lugar destacado. A altura é aproximada.": "CAJÓN: arme la caja (laterales, contrafrentes y fondo) y encájela en las correderas, en el lugar destacado. La altura es aproximada.",
    " Móvel montado com painéis no projeto (módulo construído): a posição é aproximada.": " Mueble armado con paneles en el proyecto (módulo construido): la posición es aproximada.",
    "Peça do AMBIENTE: faz parte de “{0}”. O lugar dela está no projeto da loja.": "Pieza del AMBIENTE: forma parte de “{0}”. Su lugar está en el proyecto de la tienda.",
  },
  en: {
    "Lado ESQUERDO do móvel (olhando de frente). Ranhura e furação para dentro.": "LEFT side of the cabinet (facing it). Groove and holes facing in.",
    "Lado DIREITO do móvel (olhando de frente). Ranhura e furação para dentro.": "RIGHT side of the cabinet (facing it). Groove and holes facing in.",
    "Lateral do móvel. Ranhura e furação para dentro.": "Cabinet side panel. Groove and holes facing in.",
    "Lateral do MEIO: separa os vãos do móvel.": "MIDDLE side panel: divides the cabinet sections.",
    "Base de BAIXO de um dos vãos, entre as laterais.": "BOTTOM panel of one of the sections, between the side panels.",
    "Base de BAIXO do móvel, entre as laterais.": "BOTTOM panel of the cabinet, between the side panels.",
    "Base de CIMA de um dos vãos, entre as laterais.": "TOP panel of one of the sections, between the side panels.",
    "Base de CIMA (teto) do móvel, entre as laterais.": "TOP panel of the cabinet, between the side panels.",
    "Travessa em CIMA, entre as laterais (uma na frente, outra atrás).": "TOP rail, between the side panels (one at the front, one at the back).",
    "Prateleira DENTRO do móvel, sobre suportes, recuada da frente. A altura é aproximada.": "Shelf INSIDE the cabinet, on shelf supports, set back from the front. The height is approximate.",
    "Rodapé EMBAIXO, na frente, sob a base.": "Kickboard at the BOTTOM, at the front, under the bottom panel.",
    "FUNDO do móvel, encaixado na ranhura das laterais e das bases.": "BACK panel of the cabinet, fitted into the groove of the side, top and bottom panels.",
    "Painel de FUNDO do móvel ({0} mm), na parte de trás, entre as laterais.": "BACK panel of the cabinet ({0} mm), at the back, between the side panels.",
    "Divisória VERTICAL dentro do vão.": "VERTICAL divider inside the section.",
    "PORTA na frente do móvel. A ordem das portas é aproximada.": "DOOR on the front of the cabinet. The order of the doors is approximate.",
    "FRENTE de gaveta, na frente do móvel. A ordem é aproximada.": "DRAWER FRONT on the front of the cabinet. The order is approximate.",
    "Painel que vai ATRÁS da frente de gaveta de mesma medida.": "Panel that goes BEHIND the drawer front of the same size.",
    "Painel FIXO dentro do vão do móvel da mesma largura (fecha o nicho). A altura é aproximada: confira no projeto.": "FIXED panel inside the cabinet section of the same width (closes the niche). The height is approximate: check the project.",
    "Peça do AMBIENTE, não faz parte de um móvel. O lugar dela (parede, nicho, painel) está no projeto da loja.": "ROOM part, not part of a cabinet. Its place (wall, niche, panel) is in the store’s project.",
    "BASE entre as laterais. Em baixo ou em cima: o Focco não diz, confira a furação no desenho.": "TOP/BOTTOM panel between the side panels. Bottom or top: the system doesn’t say, check the holes on the drawing.",
    "Componente da PORTA (quadro, travessa ou vidro): vai montado nela, no lugar destacado.": "DOOR component (frame, rail or glass): it is fitted to the door, in the highlighted place.",
    "Componente da FRENTE (quadro, travessa ou vidro): vai montado nela, no lugar destacado.": "FRONT component (frame, rail or glass): it is fitted to the front, in the highlighted place.",
    "GAVETA: monte a caixa (laterais, contra-frentes e fundo) e encaixe nas corrediças, no lugar destacado. A altura é aproximada.": "DRAWER: assemble the box (sides, front/back panels and bottom) and fit it on the runners, in the highlighted place. The height is approximate.",
    " Móvel montado com painéis no projeto (módulo construído): a posição é aproximada.": " Cabinet built from panels in the project (custom module): the position is approximate.",
    "Peça do AMBIENTE: faz parte de “{0}”. O lugar dela está no projeto da loja.": "ROOM part: belongs to “{0}”. Its place is in the store’s project.",
  },
};

// nome da peça pelo tipo (o nome do Promob vem em português; a descrição original fica nos detalhes)
const NOME_TIPO = {
  es: { lateral_e: "Lateral izquierdo", lateral_d: "Lateral derecho", lateral: "Lateral", lateral_int: "Lateral del medio",
    base_inf: "Base inferior", base_sup: "Base superior", travessa: "Travesaño", prateleira: "Estante", rodape: "Zócalo",
    fundo: "Fondo", divisoria: "División", porta: "Puerta", frente: "Frente de cajón", painel_frente: "Panel detrás del frente",
    painel_vao: "Panel fijo", gaveta: "Cajón" },
  en: { lateral_e: "Left side panel", lateral_d: "Right side panel", lateral: "Side panel", lateral_int: "Middle side panel",
    base_inf: "Bottom panel", base_sup: "Top panel", travessa: "Rail", prateleira: "Shelf", rodape: "Kickboard",
    fundo: "Back panel", divisoria: "Divider", porta: "Door", frente: "Drawer front", painel_frente: "Panel behind front",
    painel_vao: "Fixed panel", gaveta: "Drawer" },
};
// nome de peça "outro" (painéis, vistas...): troca só as palavras conhecidas do começo
const PALAVRAS = {
  es: [[/^Painel/i, "Panel"], [/^Vista/i, "Vista"], [/^Afastador/i, "Separador"], [/^Tampo/i, "Tapa"]],
  en: [[/^Painel/i, "Panel"], [/^Vista/i, "Finishing strip"], [/^Afastador/i, "Spacer"], [/^Tampo/i, "Top"]],
};

let idioma = "pt";

// escolhido pelo montador (salvo neste celular) › idioma do pedido › idioma do celular › português
function idiomaEscolhido(ped) {
  let salvo = null;
  try { salvo = localStorage.getItem("montagem-idioma"); } catch (e) { /* sem armazenamento */ }
  if (salvo && IDIOMAS[salvo]) return salvo;
  if (ped && IDIOMAS[ped.idioma]) return ped.idioma;
  for (const l of navigator.languages || [navigator.language || ""]) {
    if (/^pt-PT/i.test(l)) return "pt-PT";
    const b = String(l || "").slice(0, 2).toLowerCase();
    if (b === "pt") return "pt";
    if (b === "es" || b === "en") return b;
  }
  return "pt";
}

function formata(s, args) { return s.replace(/\{(\d)\}/g, (_, i) => args[+i] === undefined ? "" : String(args[+i])); }
function t(s, ...args) {
  const d = TXT[idioma];
  return formata(d && d[s] !== undefined ? d[s] : s, args);
}
// "onde vai": frase do agente (com o final de "módulo construído" e "faz parte de “X”")
function tOnde(s) {
  const d = ONDE[idioma];
  if (!d || !s) return s;
  const fim = " Móvel montado com painéis no projeto (módulo construído): a posição é aproximada.";
  let corpo = s, sufixo = "";
  if (s.endsWith(fim)) { corpo = s.slice(0, -fim.length); sufixo = d[fim]; }
  let r = d[corpo];
  if (r === undefined) {
    const m = corpo.match(/^Peça do AMBIENTE: faz parte de “(.*)”\. O lugar dela está no projeto da loja\.$/);
    // fundo grosso (R10 do gerador): a espessura vem no texto
    const f = corpo.match(/^Painel de FUNDO do móvel \(([\d.]+) mm\), na parte de trás, entre as laterais\.$/);
    r = m ? formata(d["Peça do AMBIENTE: faz parte de “{0}”. O lugar dela está no projeto da loja."], [m[1]])
      : f ? formata(d["Painel de FUNDO do móvel ({0} mm), na parte de trás, entre as laterais."], [f[1]]) : corpo;
  }
  return r + sufixo;
}
function tNome(p) {
  if (!p) return "";
  const porTipo = NOME_TIPO[idioma];
  if (!porTipo) return p.nome;
  if (porTipo[p.tipo]) return porTipo[p.tipo];
  for (const [re, x] of PALAVRAS[idioma] || []) if (re.test(p.nome)) return p.nome.replace(re, x);
  return p.nome;
}
function tMovel(nome) {
  const m = String(nome || "").match(/^(Móvel|Peça do ambiente) (\d+)$/);
  return m ? t(m[1] + " {0}", m[2]) : nome;
}

// textos fixos da página: data-i18n (texto), data-i18n-html (com negrito), data-i18n-ph (placeholder e aria-label)
function aplicarIdioma(novo) {
  idioma = novo;
  document.documentElement.lang = idioma === "pt" ? "pt-BR" : idioma;
  document.querySelectorAll("[data-i18n]").forEach(el => { if (el.dataset.pt === undefined) el.dataset.pt = el.textContent.trim(); el.textContent = t(el.dataset.pt); });
  document.querySelectorAll("[data-i18n-html]").forEach(el => { if (el.dataset.pt === undefined) el.dataset.pt = el.innerHTML.trim(); el.innerHTML = t(el.dataset.pt); });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    if (el.dataset.pt === undefined) { el.dataset.pt = el.placeholder; el.dataset.ptAria = el.getAttribute("aria-label") || ""; }
    el.placeholder = t(el.dataset.pt); if (el.dataset.ptAria) el.setAttribute("aria-label", t(el.dataset.ptAria));
  });
  document.querySelectorAll(".selIdioma").forEach(s => { s.value = idioma; s.setAttribute("aria-label", t("Idioma")); });
}

// seletor de idioma (tela de entrada e tela da peça); render() é do app.js
document.querySelectorAll(".selIdioma").forEach(s => {
  s.innerHTML = Object.entries(IDIOMAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  s.addEventListener("change", () => {
    try { localStorage.setItem("montagem-idioma", s.value); } catch (e) { /* vale só nesta visita */ }
    aplicarIdioma(s.value);
    if (typeof render === "function") render();
  });
});
aplicarIdioma(idiomaEscolhido(null));
