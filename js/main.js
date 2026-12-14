(() => {
  const GIFTS = [
    { name: "Bougie parfumée artisanale", price: 9, who: "collègue", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Cocooning maison", icon: "🕯️" },
    { name: "Chaussettes à motifs rigolotes", price: 8, who: "ado", occ: "anniversaire", swatch: "swatch-green", category: "Petit prix, grand effet", icon: "🧦" },
    { name: "Porte-clés gravé sur mesure", price: 7, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🔑" },
    { name: "Tablette de chocolat grand cru", price: 6, who: "adulte", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Gourmands", icon: "🍫" },
    { name: "Carnet de notes en cuir", price: 9, who: "collègue", occ: "crémaillère", swatch: "swatch-green", category: "Créatifs & DIY", icon: "📓" },
    { name: "Petit jeu de cartes à collectionner", price: 8, who: "enfant", occ: "anniversaire", swatch: "swatch-pink", category: "Pour les gamers", icon: "🃏" },
    { name: "Coffret de savons artisanaux", price: 9, who: "adulte", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧼" },
    { name: "Marque-pages en bois gravé", price: 6, who: "ado", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🔖" },
    { name: "Sachet découverte de thés du monde", price: 9, who: "collègue", occ: "crémaillère", swatch: "swatch-pink", category: "Gourmands", icon: "🍵" },

    { name: "Coffret dégustation de thés", price: 28, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Gourmands", icon: "🫖" },
    { name: "Carnet de croquis premium", price: 22, who: "ado", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "✏️" },
    { name: "Kit plantes aromatiques d'intérieur", price: 24, who: "collègue", occ: "crémaillère", swatch: "swatch-green", category: "Cocooning maison", icon: "🌿" },
    { name: "Jeu de société format poche", price: 18, who: "couple", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Pour les gamers", icon: "🎲" },
    { name: "Gourde isotherme", price: 19, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🥤" },
    { name: "Plaid polaire", price: 25, who: "couple", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧶" },
    { name: "Puzzle 1000 pièces", price: 16, who: "adulte", occ: "Noël", swatch: "swatch-green", category: "Pour les gamers", icon: "🧩" },
    { name: "Kit de café de spécialité", price: 26, who: "adulte", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "☕" },
    { name: "Bougie de luxe au parfum boisé", price: 24, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Cocooning maison", icon: "🕯️" },
    { name: "Écouteurs filaires haute qualité", price: 20, who: "ado", occ: "anniversaire", swatch: "swatch-green", category: "Tech & gadgets", icon: "🎧" },
    { name: "Roman best-seller du moment", price: 14, who: "adulte", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Petit prix, grand effet", icon: "📖" },
    { name: "Kit de bricolage bois à monter", price: 23, who: "enfant", occ: "Noël", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🔨" },
    { name: "Jeu de construction en briques", price: 29, who: "enfant", occ: "anniversaire", swatch: "swatch-green", category: "Pour les gamers", icon: "🧱" },

    { name: "Casque audio sans fil", price: 45, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-tan", fav: true, category: "Tech & gadgets", icon: "🎧" },
    { name: "Plaid en grosse maille", price: 39, who: "couple", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧶" },
    { name: "Jeu de société pour soirées", price: 32, who: "couple", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Pour les gamers", icon: "🎲" },
    { name: "Lampe d'ambiance connectée", price: 36, who: "jeune adulte", occ: "crémaillère", swatch: "swatch-pink", category: "Tech & gadgets", icon: "💡" },
    { name: "Kit à cocktails maison", price: 34, who: "couple", occ: "anniversaire", swatch: "swatch-green", category: "Gourmands", icon: "🍸" },
    { name: "Coffret dégustation bières artisanales", price: 38, who: "adulte", occ: "Noël", swatch: "swatch-tan", category: "Gourmands", icon: "🍺" },
    { name: "Mini four à raclette", price: 42, who: "couple", occ: "crémaillère", swatch: "swatch-pink", category: "Gourmands", icon: "🧀" },
    { name: "Sac à dos citadin", price: 45, who: "jeune adulte", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "🎒" },
    { name: "Coffret massage duo", price: 48, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Cocooning maison", icon: "💆" },
    { name: "Trottinette pliable enfant", price: 49, who: "enfant", occ: "anniversaire", swatch: "swatch-green", category: "Tech & gadgets", icon: "🛴" },

    { name: "Mini imprimante photo", price: 62, who: "ado", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "📸" },
    { name: "Enceinte portable étanche", price: 55, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🔊" },
    { name: "Casque à réduction de bruit", price: 89, who: "jeune adulte", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🎧" },
    { name: "Coffret spa et soins", price: 65, who: "adulte", occ: "anniversaire", swatch: "swatch-green", category: "Cocooning maison", icon: "🧖" },
    { name: "Machine à café à capsules", price: 79, who: "couple", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "☕" },
    { name: "Tablette graphique débutant", price: 72, who: "ado", occ: "Noël", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🎨" },
    { name: "Vélo d'appartement pliable", price: 110, who: "adulte", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "🚴" },
    { name: "Montre connectée basique", price: 58, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-tan", category: "Tech & gadgets", icon: "⌚" },

    { name: "Stickers rétro à collectionner", price: 5, who: "enfant", occ: "anniversaire", swatch: "swatch-pink", category: "Pour les gamers", icon: "🏷️" },
    { name: "Mini loupe de poche vintage", price: 8, who: "ado", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Créatifs & DIY", icon: "🔍" },
    { name: "Tablette de chocolat épicée", price: 7, who: "adulte", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Gourmands", icon: "🌶️" },
    { name: "Mini carnet pop-up", price: 9, who: "enfant", occ: "anniversaire", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "📔" },
    { name: "Infusion bio en vrac", price: 8, who: "collègue", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "🌼" },
    { name: "Porte-savon en céramique", price: 9, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Cocooning maison", icon: "🧴" },
    { name: "Mini plante grasse en pot", price: 6, who: "collègue", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Cocooning maison", icon: "🪴" },
    { name: "Dé à jouer géant en bois", price: 9, who: "enfant", occ: "anniversaire", swatch: "swatch-tan", category: "Pour les gamers", icon: "🎲" },

    { name: "Kit de thé glacé maison", price: 17, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Gourmands", icon: "🧊" },
    { name: "Coussin brodé personnalisable", price: 24, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Cocooning maison", icon: "🛋️" },
    { name: "Mini aquarium de bureau", price: 26, who: "collègue", occ: "crémaillère", swatch: "swatch-tan", category: "Cocooning maison", icon: "🐠" },
    { name: "Jeu de fléchettes magnétiques", price: 19, who: "ado", occ: "anniversaire", swatch: "swatch-green", category: "Pour les gamers", icon: "🎯" },
    { name: "Kit de peinture par numéros", price: 22, who: "adulte", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🖼️" },
    { name: "Coffret chocolats fins", price: 20, who: "couple", occ: "Noël", swatch: "swatch-tan", category: "Gourmands", icon: "🍬" },
    { name: "Lampe de chevet tactile", price: 28, who: "jeune adulte", occ: "crémaillère", swatch: "swatch-green", category: "Tech & gadgets", icon: "💡" },
    { name: "Jeu de cartes à gratter \"défis\"", price: 15, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Pour les gamers", icon: "🃏" },
    { name: "Mug thermique à infuseur", price: 18, who: "collègue", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Gourmands", icon: "☕" },
    { name: "Kit de calligraphie débutant", price: 21, who: "ado", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🖋️" },
    { name: "Housse de coussin en velours", price: 16, who: "couple", occ: "crémaillère", swatch: "swatch-pink", category: "Cocooning maison", icon: "🛋️" },

    { name: "Enceinte Bluetooth avec veilleuse", price: 38, who: "enfant", occ: "anniversaire", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🔊" },
    { name: "Set de couteaux de cuisine", price: 44, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Gourmands", icon: "🔪" },
    { name: "Kit de brassage de bière maison", price: 46, who: "adulte", occ: "Noël", swatch: "swatch-pink", category: "Gourmands", icon: "🍺" },
    { name: "Chargeur sans fil design", price: 32, who: "jeune adulte", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🔌" },
    { name: "Peluche géante", price: 35, who: "enfant", occ: "Noël", swatch: "swatch-green", category: "Pour les gamers", icon: "🧸" },
    { name: "Plaid chauffant USB", price: 42, who: "couple", occ: "Noël", swatch: "swatch-pink", category: "Cocooning maison", icon: "🔥" },
    { name: "Jeu de société coopératif", price: 36, who: "couple", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Pour les gamers", icon: "🎲" },
    { name: "Kit de jardinage complet", price: 33, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Cocooning maison", icon: "🌱" },
    { name: "Trousse de maquillage pro", price: 40, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "💄" },

    { name: "Appareil à pain maison", price: 65, who: "couple", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "🍞" },
    { name: "Trottinette électrique enfant", price: 95, who: "enfant", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "🛴" },
    { name: "Robot aspirateur compact", price: 120, who: "adulte", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🤖" },
    { name: "Hamac de voyage", price: 58, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-tan", category: "Petit prix, grand effet", icon: "🏕️" },
    { name: "Liseuse numérique", price: 99, who: "adulte", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "📱" },
    { name: "Coffret œnologie découverte", price: 68, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Gourmands", icon: "🍷" },
    { name: "Table de massage pliante", price: 85, who: "couple", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "💆" },

    { name: "Album photo personnalisé", price: 26, who: "parent", occ: "anniversaire", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🖼️" },
    { name: "Coffret bien-être pour parents", price: 45, who: "parent", occ: "Noël", swatch: "swatch-pink", category: "Cocooning maison", icon: "🛀" },
    { name: "Bracelet d'amitié personnalisé", price: 14, who: "ami·e", occ: "anniversaire", swatch: "swatch-tan", category: "Petit prix, grand effet", icon: "🧵" },
    { name: "Jeu à deux rapide et fun", price: 22, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Pour les gamers", icon: "🎮" },
    { name: "Kit auto-soin visage", price: 28, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Cocooning maison", icon: "🧖" },
    { name: "Carnet bullet journal", price: 16, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Créatifs & DIY", icon: "📝" },
    { name: "Bouquet de fleurs séchées", price: 25, who: "couple", occ: "Saint-Valentin", swatch: "swatch-green", category: "Cocooning maison", icon: "💐" },
    { name: "Coffret chocolats & bougie", price: 22, who: "couple", occ: "Saint-Valentin", swatch: "swatch-pink", category: "Gourmands", icon: "💝" },
    { name: "Gourde personnalisée équipe", price: 18, who: "collègue", occ: "pot de départ", swatch: "swatch-tan", category: "Petit prix, grand effet", icon: "🥤" },
    { name: "Livre d'or personnalisé", price: 24, who: "collègue", occ: "pot de départ", swatch: "swatch-green", category: "Créatifs & DIY", icon: "📖" },
    { name: "Boîte de chocolats remerciement", price: 15, who: "collègue", occ: "remerciement", swatch: "swatch-pink", category: "Gourmands", icon: "🍬" },
    { name: "Petite plante porte-bonheur", price: 20, who: "collègue", occ: "remerciement", swatch: "swatch-tan", category: "Cocooning maison", icon: "🍀" },
    { name: "Appareil photo instantané premium", price: 140, who: "jeune adulte", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "📷" },
    { name: "Robot cuiseur multifonction", price: 180, who: "couple", occ: "crémaillère", swatch: "swatch-pink", category: "Gourmands", icon: "🍲" },
    { name: "Casque de réalité virtuelle découverte", price: 220, who: "ado", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🥽" },

    { name: "Enceinte connectée haut de gamme", price: 130, who: "jeune adulte", occ: "crémaillère", swatch: "swatch-green", category: "Tech & gadgets", icon: "🔊" },
    { name: "Bon cadeau séjour bien-être en duo", price: 199, who: "couple", occ: "anniversaire", swatch: "swatch-pink", category: "Cocooning maison", icon: "🏨" },
    { name: "Trottinette électrique pliable", price: 320, who: "jeune adulte", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🛴" },

    { name: "Mini kaléidoscope artisanal", price: 8, who: "enfant", occ: "anniversaire", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🔮" },
    { name: "Tasse à message caché", price: 9, who: "collègue", occ: "remerciement", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "☕" },
    { name: "Pin's émaillé collector", price: 7, who: "ado", occ: "anniversaire", swatch: "swatch-tan", category: "Pour les gamers", icon: "📌" },
    { name: "Savon parfumé en forme de fleur", price: 6, who: "couple", occ: "Saint-Valentin", swatch: "swatch-green", category: "Cocooning maison", icon: "🌸" },
    { name: "Mini jeu de poche voyage", price: 9, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Pour les gamers", icon: "🧩" },
    { name: "Carte à gratter \"Idées de sorties\"", price: 8, who: "couple", occ: "Saint-Valentin", swatch: "swatch-tan", category: "Pour les gamers", icon: "🎟️" },
    { name: "Chouchou et accessoires cheveux", price: 7, who: "ado", occ: "anniversaire", swatch: "swatch-green", category: "Petit prix, grand effet", icon: "🎀" },
    { name: "Sachet de graines à planter", price: 5, who: "collègue", occ: "remerciement", swatch: "swatch-pink", category: "Cocooning maison", icon: "🌱" },

    { name: "Thermomètre à thé design", price: 16, who: "adulte", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "🌡️" },
    { name: "Boîte à musique miniature", price: 19, who: "enfant", occ: "Noël", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🎵" },
    { name: "Chaussettes thermiques randonnée", price: 14, who: "ado", occ: "Noël", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🧦" },
    { name: "Kit de tatouages éphémères", price: 12, who: "ado", occ: "anniversaire", swatch: "swatch-tan", category: "Pour les gamers", icon: "✨" },
    { name: "Mini plante à faire pousser soi-même", price: 15, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Cocooning maison", icon: "🌼" },
    { name: "Porte-monnaie en toile", price: 18, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "👛" },
    { name: "Coffret de thés détox", price: 17, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Gourmands", icon: "🍵" },
    { name: "Jeu de mini-quilles de bureau", price: 20, who: "collègue", occ: "pot de départ", swatch: "swatch-green", category: "Pour les gamers", icon: "🎳" },

    { name: "Casque de douche luxe", price: 28, who: "adulte", occ: "crémaillère", swatch: "swatch-pink", category: "Cocooning maison", icon: "🚿" },
    { name: "Kit de cocktails sans alcool", price: 24, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Gourmands", icon: "🍹" },
    { name: "Carnet de voyage illustré", price: 22, who: "ami·e", occ: "anniversaire", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🗺️" },
    { name: "Mini projecteur d'étoiles", price: 29, who: "enfant", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🌌" },
    { name: "Coffret bougies de massage", price: 26, who: "couple", occ: "Saint-Valentin", swatch: "swatch-tan", category: "Cocooning maison", icon: "🕯️" },
    { name: "Kit de peinture sur céramique", price: 23, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🎨" },
    { name: "Panier gourmand régional", price: 27, who: "collègue", occ: "pot de départ", swatch: "swatch-pink", category: "Gourmands", icon: "🧺" },
    { name: "Lampe photophore solaire", price: 21, who: "parent", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🏮" },

    { name: "Mini imprimante d'étiquettes", price: 38, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Tech & gadgets", icon: "🏷️" },
    { name: "Kit de brassage de kombucha", price: 35, who: "adulte", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Gourmands", icon: "🫙" },
    { name: "Plaid double épaisseur", price: 45, who: "parent", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧶" },
    { name: "Jeu de société stratégie avancée", price: 42, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Pour les gamers", icon: "🎲" },
    { name: "Trousse de voyage organisée", price: 32, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🧳" },
    { name: "Kit de calligraphie avancé", price: 40, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Créatifs & DIY", icon: "🖋️" },
    { name: "Coffret saveurs du monde", price: 48, who: "collègue", occ: "remerciement", swatch: "swatch-green", category: "Gourmands", icon: "🌍" },
    { name: "Hamac de jardin compact", price: 36, who: "couple", occ: "crémaillère", swatch: "swatch-pink", category: "Cocooning maison", icon: "🏕️" },

    { name: "Mini barbecue de table", price: 58, who: "couple", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "🍖" },
    { name: "Casque audio enfant sécurisé", price: 52, who: "enfant", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "🎧" },
    { name: "Kit de jardinage urbain", price: 62, who: "parent", occ: "anniversaire", swatch: "swatch-pink", category: "Cocooning maison", icon: "🌻" },
    { name: "Appareil à smoothies compact", price: 55, who: "adulte", occ: "crémaillère", swatch: "swatch-tan", category: "Gourmands", icon: "🥤" },
    { name: "Coffret initiation à la poterie", price: 68, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🏺" },
    { name: "Bon pour un cours de cuisine", price: 65, who: "ami·e", occ: "anniversaire", swatch: "swatch-pink", category: "Gourmands", icon: "👨‍🍳" },
    { name: "Sac de voyage cabine", price: 70, who: "jeune adulte", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🧳" },
    { name: "Coffret vin et accessoires", price: 60, who: "couple", occ: "Saint-Valentin", swatch: "swatch-green", category: "Gourmands", icon: "🍷" },

    { name: "Montre à mécanisme visible", price: 92, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Tech & gadgets", icon: "⌚" },
    { name: "Coffret dégustation whisky découverte", price: 85, who: "adulte", occ: "Noël", swatch: "swatch-tan", category: "Gourmands", icon: "🥃" },
    { name: "Casque gaming confort", price: 95, who: "ado", occ: "Noël", swatch: "swatch-green", category: "Pour les gamers", icon: "🎧" },
    { name: "Appareil à pain et brioche", price: 88, who: "parent", occ: "Noël", swatch: "swatch-pink", category: "Gourmands", icon: "🍞" },
    { name: "Bon cadeau activité en plein air", price: 78, who: "ami·e", occ: "anniversaire", swatch: "swatch-tan", category: "Petit prix, grand effet", icon: "🏞️" },
    { name: "Sac à main artisanal", price: 82, who: "adulte", occ: "anniversaire", swatch: "swatch-green", category: "Petit prix, grand effet", icon: "👜" },

    { name: "Vélo pliant enfant", price: 135, who: "enfant", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🚲" },
    { name: "Appareil à raclette électrique premium", price: 110, who: "couple", occ: "Noël", swatch: "swatch-tan", category: "Gourmands", icon: "🧀" },
    { name: "Coffret week-end gourmand", price: 120, who: "couple", occ: "anniversaire", swatch: "swatch-green", category: "Gourmands", icon: "🍽️" },
    { name: "Casque audio haut de gamme", price: 145, who: "adulte", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🎧" },
    { name: "Table basse pliante de jardin", price: 115, who: "parent", occ: "crémaillère", swatch: "swatch-tan", category: "Cocooning maison", icon: "🪑" },
    { name: "Platine vinyle rétro", price: 130, who: "jeune adulte", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "🎵" },

    { name: "Appareil à café expresso manuel", price: 210, who: "couple", occ: "Noël", swatch: "swatch-pink", category: "Gourmands", icon: "☕" },
    { name: "Vélo électrique pliant", price: 480, who: "adulte", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🚴" },
    { name: "Séjour spa pour deux", price: 250, who: "couple", occ: "anniversaire", swatch: "swatch-green", category: "Cocooning maison", icon: "🧖" },
    { name: "Appareil photo numérique débutant", price: 300, who: "ado", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "📷" },
    { name: "Coffret dégustation grands crus", price: 165, who: "couple", occ: "anniversaire", swatch: "swatch-tan", category: "Gourmands", icon: "🍷" },

    { name: "Mini loupe grossissante pour lecture", price: 7, who: "adulte", occ: "remerciement", swatch: "swatch-green", category: "Petit prix, grand effet", icon: "🔍" },
    { name: "Set de crayons de couleur premium", price: 9, who: "enfant", occ: "anniversaire", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🖍️" },
    { name: "Porte-bonheur trèfle en bois", price: 6, who: "collègue", occ: "remerciement", swatch: "swatch-tan", category: "Cocooning maison", icon: "🍀" },
    { name: "Mini ballon gonflable surprise", price: 5, who: "enfant", occ: "anniversaire", swatch: "swatch-green", category: "Pour les gamers", icon: "🎈" },
    { name: "Tablette de chocolat au caramel salé", price: 8, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Gourmands", icon: "🍫" },
    { name: "Stylo plume économique", price: 9, who: "ado", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Créatifs & DIY", icon: "🖋️" },
    { name: "Bracelet brésilien tissé", price: 7, who: "ami·e", occ: "Saint-Valentin", swatch: "swatch-green", category: "Petit prix, grand effet", icon: "🧵" },
    { name: "Porte-photo origami", price: 8, who: "collègue", occ: "remerciement", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🖼️" },

    { name: "Boîte à thé en bois gravée", price: 19, who: "parent", occ: "Noël", swatch: "swatch-tan", category: "Gourmands", icon: "📦" },
    { name: "Set de 3 bougies parfumées voyage", price: 16, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Cocooning maison", icon: "🕯️" },
    { name: "Casquette brodée personnalisée", price: 18, who: "ado", occ: "anniversaire", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🧢" },
    { name: "Kit origami débutant", price: 13, who: "enfant", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Créatifs & DIY", icon: "🪁" },
    { name: "Mug isotherme à paillettes", price: 15, who: "collègue", occ: "pot de départ", swatch: "swatch-green", category: "Gourmands", icon: "☕" },
    { name: "Jeu de 52 cartes illustrées", price: 11, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Pour les gamers", icon: "🃏" },
    { name: "Porte-clés multi-outils", price: 17, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🔧" },

    { name: "Coffret 3 sirops artisanaux", price: 24, who: "collègue", occ: "remerciement", swatch: "swatch-green", category: "Gourmands", icon: "🧃" },
    { name: "Écharpe en laine douce", price: 28, who: "parent", occ: "Noël", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🧣" },
    { name: "Kit de nail art complet", price: 22, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Cocooning maison", icon: "💅" },
    { name: "Jeu de fléchettes en feutrine enfant", price: 20, who: "enfant", occ: "anniversaire", swatch: "swatch-green", category: "Pour les gamers", icon: "🎯" },
    { name: "Carnet photo Polaroid", price: 25, who: "ado", occ: "anniversaire", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🖼️" },
    { name: "Bon d'une séance ciné en duo", price: 26, who: "couple", occ: "Saint-Valentin", swatch: "swatch-tan", category: "Petit prix, grand effet", icon: "🎬" },
    { name: "Coffret miel et confitures locales", price: 23, who: "parent", occ: "remerciement", swatch: "swatch-green", category: "Gourmands", icon: "🍯" },

    { name: "Enceinte portable mini format", price: 39, who: "ami·e", occ: "anniversaire", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🔊" },
    { name: "Coffret initiation à la mixologie", price: 44, who: "couple", occ: "juste pour faire plaisir", swatch: "swatch-tan", category: "Gourmands", icon: "🍸" },
    { name: "Sac banane tendance", price: 33, who: "jeune adulte", occ: "Noël", swatch: "swatch-green", category: "Petit prix, grand effet", icon: "🎒" },
    { name: "Kit de peinture murale créative", price: 46, who: "soi-même", occ: "crémaillère", swatch: "swatch-pink", category: "Créatifs & DIY", icon: "🖌️" },
    { name: "Plaid à motifs jacquard", price: 41, who: "couple", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧶" },
    { name: "Coffret dégustation fromages affinés", price: 37, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Gourmands", icon: "🧀" },
    { name: "Jeu de société ambiance soirée", price: 34, who: "ami·e", occ: "juste pour faire plaisir", swatch: "swatch-pink", category: "Pour les gamers", icon: "🎲" },
    { name: "Coffret bien-être homme", price: 45, who: "adulte", occ: "Saint-Valentin", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧴" },

    { name: "Appareil à glaçons sphériques", price: 54, who: "couple", occ: "Noël", swatch: "swatch-green", category: "Gourmands", icon: "🧊" },
    { name: "Kit de brassage de bière premium", price: 70, who: "adulte", occ: "Noël", swatch: "swatch-pink", category: "Gourmands", icon: "🍺" },
    { name: "Lampe de bureau articulée design", price: 58, who: "parent", occ: "crémaillère", swatch: "swatch-tan", category: "Tech & gadgets", icon: "💡" },
    { name: "Coffret initiation à la broderie", price: 52, who: "soi-même", occ: "juste pour faire plaisir", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🧵" },
    { name: "Sac de sport compartimenté", price: 65, who: "jeune adulte", occ: "Noël", swatch: "swatch-pink", category: "Petit prix, grand effet", icon: "🎒" },
    { name: "Plaid chauffant électrique", price: 72, who: "parent", occ: "Noël", swatch: "swatch-tan", category: "Cocooning maison", icon: "🔥" },

    { name: "Appareil à yaourts maison", price: 82, who: "adulte", occ: "crémaillère", swatch: "swatch-green", category: "Gourmands", icon: "🥛" },
    { name: "Casque VR léger entrée de gamme", price: 98, who: "ado", occ: "Noël", swatch: "swatch-pink", category: "Pour les gamers", icon: "🥽" },
    { name: "Sac à dos photographe", price: 90, who: "jeune adulte", occ: "anniversaire", swatch: "swatch-tan", category: "Tech & gadgets", icon: "📷" },
    { name: "Bon cadeau atelier poterie en duo", price: 80, who: "couple", occ: "Saint-Valentin", swatch: "swatch-green", category: "Créatifs & DIY", icon: "🏺" },
    { name: "Montre analogique classique", price: 95, who: "adulte", occ: "anniversaire", swatch: "swatch-pink", category: "Tech & gadgets", icon: "⌚" },

    { name: "Robot pâtissier compact", price: 140, who: "adulte", occ: "Noël", swatch: "swatch-tan", category: "Gourmands", icon: "🧁" },
    { name: "Enceinte Bluetooth étanche grand format", price: 125, who: "jeune adulte", occ: "crémaillère", swatch: "swatch-green", category: "Tech & gadgets", icon: "🔊" },
    { name: "Liseuse enfant éducative", price: 110, who: "enfant", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "📱" },
    { name: "Coffret week-end détente en duo", price: 148, who: "couple", occ: "anniversaire", swatch: "swatch-tan", category: "Cocooning maison", icon: "🧖" },
    { name: "Vélo pliant adulte", price: 135, who: "adulte", occ: "Noël", swatch: "swatch-green", category: "Tech & gadgets", icon: "🚲" },

    { name: "Appareil à expresso automatique", price: 290, who: "adulte", occ: "Noël", swatch: "swatch-pink", category: "Gourmands", icon: "☕" },
    { name: "Trottinette tout-terrain", price: 260, who: "ado", occ: "Noël", swatch: "swatch-tan", category: "Tech & gadgets", icon: "🛴" },
    { name: "Séjour gastronomique étoilé", price: 350, who: "couple", occ: "anniversaire", swatch: "swatch-green", category: "Gourmands", icon: "🍽️" },
    { name: "Casque de réalité virtuelle pro", price: 420, who: "jeune adulte", occ: "Noël", swatch: "swatch-pink", category: "Tech & gadgets", icon: "🥽" }
  ];

  function budgetBucket(price) {
    if (price < 10) return "moins de 10 €";
    if (price <= 20) return "10 à 20 €";
    if (price <= 30) return "20 à 30 €";
    if (price <= 50) return "30 à 50 €";
    if (price <= 75) return "50 à 75 €";
    if (price <= 100) return "75 à 100 €";
    if (price <= 150) return "100 à 150 €";
    return "plus de 150 €";
  }

  const CATEGORIES = [
    { name: "Pour les gamers", swatch: "cat-swatch-1", icon: "🎮" },
    { name: "Cocooning maison", swatch: "cat-swatch-2", icon: "🛋️" },
    { name: "Gourmands", swatch: "cat-swatch-3", icon: "🍫" },
    { name: "Créatifs & DIY", swatch: "cat-swatch-4", icon: "🎨" },
    { name: "Tech & gadgets", swatch: "cat-swatch-5", icon: "💻" },
    { name: "Petit prix, grand effet", swatch: "cat-swatch-6", icon: "💶" }
  ];

  const CATALOG_COUNT = GIFTS.length;

  const TWEMOJI_BASE = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/";

  function parseEmoji(el) {
    if (window.twemoji && el) window.twemoji.parse(el, { folder: "svg", ext: ".svg", base: TWEMOJI_BASE });
  }

  const FAVS_KEY = "cadeaupile:favs";

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem(FAVS_KEY)) || {}; }
    catch { return {}; }
  }

  function saveFavs(favs) {
    try { localStorage.setItem(FAVS_KEY, JSON.stringify(favs)); }
    catch { /* private browsing or storage disabled: favorites just won't persist */ }
  }

  function buildGiftGrid(openGiftModal) {
    const grid = document.getElementById("gift-grid");
    const frag = document.createDocumentFragment();
    const favs = loadFavs();

    GIFTS.forEach((gift, i) => {
      const isFav = favs[gift.name] ?? !!gift.fav;
      const card = document.createElement("article");
      card.className = "gift-card";
      card.dataset.budget = budgetBucket(gift.price);
      card.dataset.who = gift.who;
      card.dataset.occ = gift.occ;
      card.dataset.category = gift.category;
      card.innerHTML = `
        <div class="gift-image ${gift.swatch}">
          <span class="gift-icon">${gift.icon}</span>
          <button class="fav-btn${isFav ? " active" : ""}" aria-label="Ajouter aux favoris" aria-pressed="${isFav ? "true" : "false"}">♥</button>
        </div>
        <div class="gift-body">
          <h3 class="gift-name">${gift.name}</h3>
          <div class="gift-price">≈ ${gift.price} €</div>
          <div class="gift-tags">
            <span class="tag-who">${gift.who}</span>
            <span class="tag-occ">${gift.occ}</span>
          </div>
          <button class="gift-cta" type="button">Voir l'idée</button>
        </div>
      `;
      const favBtn = card.querySelector(".fav-btn");
      favBtn.addEventListener("click", () => {
        const active = favBtn.classList.toggle("active");
        favBtn.setAttribute("aria-pressed", active ? "true" : "false");
        favs[gift.name] = active;
        saveFavs(favs);
      });
      card.querySelector(".gift-cta").addEventListener("click", () => openGiftModal(gift));
      parseEmoji(card.querySelector(".gift-icon"));
      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  function buildCategoryGrid() {
    const grid = document.getElementById("cat-grid");
    const frag = document.createDocumentFragment();

    CATEGORIES.forEach(cat => {
      const tile = document.createElement("a");
      tile.href = "#idees";
      tile.className = "cat-tile";
      tile.dataset.category = cat.name;
      tile.innerHTML = `
        <span class="cat-bg ${cat.swatch}"></span>
        <span class="cat-overlay"></span>
        <span class="cat-icon">${cat.icon}</span>
        <span class="cat-name">${cat.name}</span>
      `;
      parseEmoji(tile.querySelector(".cat-icon"));
      frag.appendChild(tile);
    });

    grid.appendChild(frag);
  }

  function setupHeaderShadow() {
    const header = document.getElementById("site-header");
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function setupMobileMenu() {
    const btn = document.getElementById("menu-btn");
    const nav = document.getElementById("nav-mobile");

    const closeMenu = () => {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    };

    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
    window.addEventListener("resize", () => { if (window.innerWidth >= 860) closeMenu(); });
  }

  function setupFilters() {
    const resultLine = document.getElementById("result-line");
    const emptyState = document.getElementById("gift-grid-empty");
    const activeCategoryBadge = document.getElementById("active-category");
    const activeCategoryLabel = document.getElementById("active-category-label");
    const rows = ["budget", "who", "occ"];
    let activeCategory = null;

    const selectedByRow = row =>
      Array.from(document.querySelectorAll(`.filter-row[data-row="${row}"] .chip.selected`))
        .map(chip => chip.dataset.value);

    const setActiveCategory = category => {
      activeCategory = category;
      document.querySelectorAll(".cat-tile").forEach(tile => {
        tile.classList.toggle("active", tile.dataset.category === activeCategory);
      });
      activeCategoryBadge.style.display = activeCategory ? "" : "none";
      activeCategoryLabel.textContent = activeCategory ? `Catégorie : ${activeCategory}` : "";
      applyFilters();
    };

    const applyFilters = () => {
      const selections = rows.map(row => ({ row, values: selectedByRow(row) }));
      const nSel = selections.reduce((total, { values }) => total + values.length, 0) + (activeCategory ? 1 : 0);
      let visibleCount = 0;

      document.querySelectorAll(".gift-card").forEach(card => {
        const matchesChips = selections.every(({ row, values }) =>
          values.length === 0 || values.includes(card.dataset[row])
        );
        const matchesCategory = !activeCategory || card.dataset.category === activeCategory;
        const matches = matchesChips && matchesCategory;
        card.style.display = matches ? "" : "none";
        if (matches) visibleCount++;
      });

      emptyState.style.display = visibleCount === 0 ? "" : "none";
      const verb = visibleCount > 1 ? "correspondent" : "correspond";
      resultLine.textContent = nSel > 0
        ? `${CATALOG_COUNT} idées dans notre catalogue · ${visibleCount} ${verb} à tes filtres`
        : `${CATALOG_COUNT} idées dans notre catalogue`;
    };

    document.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const selected = chip.classList.toggle("selected");
        chip.setAttribute("aria-pressed", selected ? "true" : "false");
        applyFilters();
      });
    });

    document.querySelectorAll(".cat-tile").forEach(tile => {
      tile.addEventListener("click", e => {
        e.preventDefault();
        setActiveCategory(activeCategory === tile.dataset.category ? null : tile.dataset.category);
        document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
      });
    });

    document.getElementById("clear-category").addEventListener("click", () => setActiveCategory(null));

    document.querySelector(".cta-btn").addEventListener("click", () => {
      document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("see-all-link").addEventListener("click", e => {
      e.preventDefault();
      document.querySelectorAll(".chip.selected").forEach(chip => {
        chip.classList.remove("selected");
        chip.setAttribute("aria-pressed", "false");
      });
      setActiveCategory(null);
      document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
    });

    applyFilters();
  }

  function setupGiftModal() {
    const overlay = document.getElementById("gift-modal");
    const titleEl = document.getElementById("modal-title");
    const priceEl = document.getElementById("modal-price");
    const whoEl = document.getElementById("modal-who");
    const occEl = document.getElementById("modal-occ");
    const imageEl = document.getElementById("modal-image");
    const iconEl = document.getElementById("modal-icon");
    const buyLink = document.getElementById("modal-buy");
    let lastFocused = null;

    const close = () => {
      overlay.style.display = "none";
      if (lastFocused) lastFocused.focus();
    };

    const open = gift => {
      lastFocused = document.activeElement;
      titleEl.textContent = gift.name;
      priceEl.textContent = `≈ ${gift.price} €`;
      whoEl.textContent = gift.who;
      occEl.textContent = gift.occ;
      imageEl.className = `modal-image ${gift.swatch}`;
      iconEl.textContent = gift.icon;
      parseEmoji(iconEl);
      buyLink.href = `https://www.amazon.fr/s?k=${encodeURIComponent(gift.name)}`;
      overlay.style.display = "flex";
      document.getElementById("modal-close").focus();
    };

    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
    document.getElementById("modal-close").addEventListener("click", close);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && overlay.style.display !== "none") close();
    });

    return open;
  }

  function setupProposerForm() {
    const form = document.getElementById("proposer-form");
    const errorEl = document.getElementById("proposer-error");
    const successEl = document.getElementById("proposer-success");
    const submitBtn = form.querySelector(".proposer-submit");

    form.addEventListener("submit", e => {
      e.preventDefault();
      errorEl.style.display = "none";
      submitBtn.disabled = true;

      const body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body })
        .then(res => {
          if (!res.ok) throw new Error("network");
          form.style.display = "none";
          successEl.style.display = "block";
        })
        .catch(() => {
          errorEl.style.display = "block";
          submitBtn.disabled = false;
        });
    });
  }

  function setupNewsletterForm() {
    const form = document.getElementById("newsletter-form");
    const noteEl = document.getElementById("newsletter-note");
    const input = form.querySelector(".newsletter-input");
    const submitBtn = form.querySelector(".newsletter-btn");

    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!input.value) return;
      submitBtn.disabled = true;

      const body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body })
        .then(res => {
          if (!res.ok) throw new Error("network");
          form.style.display = "none";
          noteEl.textContent = "Merci, à vendredi ! 🎁";
        })
        .catch(() => {
          noteEl.textContent = "L'envoi a échoué — réessaie dans un instant.";
          submitBtn.disabled = false;
        });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const openGiftModal = setupGiftModal();
    buildGiftGrid(openGiftModal);
    buildCategoryGrid();
    setupHeaderShadow();
    setupMobileMenu();
    setupFilters();
    setupNewsletterForm();
    setupProposerForm();
    document.querySelectorAll(".collage-icon").forEach(parseEmoji);
  });
})();
