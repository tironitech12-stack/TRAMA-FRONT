// Mapa nome -> arquivo (Metro exige require estático).
export const imagens: Record<string, number> = {
  "avatar-feira.jpg": require("../../assets/img/avatar-feira.jpg"),
  "avatar-pomba.jpg": require("../../assets/img/avatar-pomba.jpg"),
  "caju-notif.jpg": require("../../assets/img/caju-notif.jpg"),
  "caju-wide.jpg": require("../../assets/img/caju-wide.jpg"),
  "capa-canal.jpg": require("../../assets/img/capa-canal.jpg"),
  "capa-feira.jpg": require("../../assets/img/capa-feira.jpg"),
  "capa-mercadinho.jpg": require("../../assets/img/capa-mercadinho.jpg"),
  "cat-aventura.jpg": require("../../assets/img/cat-aventura.jpg"),
  "cat-comedia.jpg": require("../../assets/img/cat-comedia.jpg"),
  "cat-drama.jpg": require("../../assets/img/cat-drama.jpg"),
  "cat-ficcao.jpg": require("../../assets/img/cat-ficcao.jpg"),
  "ep01.jpg": require("../../assets/img/ep01.jpg"),
  "ep02.jpg": require("../../assets/img/ep02.jpg"),
  "ep08.jpg": require("../../assets/img/ep08.jpg"),
  "ep09.jpg": require("../../assets/img/ep09.jpg"),
  "ep10.jpg": require("../../assets/img/ep10.jpg"),
  "feira-wide.jpg": require("../../assets/img/feira-wide.jpg"),
  "hero-feira.jpg": require("../../assets/img/hero-feira.jpg"),
  "lista-vazia.jpg": require("../../assets/img/lista-vazia.jpg"),
  "paywall-feira.jpg": require("../../assets/img/paywall-feira.jpg"),
  "pomba-wide.jpg": require("../../assets/img/pomba-wide.jpg"),
  "teaser-feira.jpg": require("../../assets/img/teaser-feira.jpg"),
};

export const img = (nome: string) => imagens[nome];
