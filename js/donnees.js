/* Jeu de démonstration : noms, équipes et postes inventés.
   Aucune donnée réelle d'exploitation. Remplacez-le par vos données
   avec « Importer » (JSON ou CSV) ; tout reste dans le navigateur. */
const DEMO = {
 "equipes": [
  {
   "id": "e1",
   "nom": "Équipe Salle",
   "libelle": "Encadrement",
   "couleur": "#8c5a3c"
  },
  {
   "id": "e2",
   "nom": "Équipe Zone A",
   "libelle": "Hall et comptoirs",
   "couleur": "#7b6bb5"
  },
  {
   "id": "e3",
   "nom": "Équipe Zone B",
   "libelle": "Orientation",
   "couleur": "#4a7d9b"
  },
  {
   "id": "e4",
   "nom": "Équipe Zone C",
   "libelle": "Comptoirs arrivée",
   "couleur": "#4f8a6b"
  },
  {
   "id": "e5",
   "nom": "Équipe Zone D",
   "libelle": "Contrôle transit",
   "couleur": "#b08a3e"
  }
 ],
 "postes": [
  {
   "id": "p01",
   "nom": "Chef de salle",
   "equipe": "e1",
   "zone": "T1",
   "zoneAff": "Hall",
   "effectif": 1,
   "penibilite": 2,
   "renfort": ""
  },
  {
   "id": "p02",
   "nom": "Coordinateur",
   "equipe": "e1",
   "zone": "T1",
   "zoneAff": "Hall",
   "effectif": 1,
   "penibilite": 3,
   "renfort": ""
  },
  {
   "id": "p03",
   "nom": "Accueil A1",
   "equipe": "e2",
   "zone": "T1",
   "zoneAff": "Zone A",
   "effectif": 4,
   "penibilite": 3,
   "renfort": "Formation"
  },
  {
   "id": "p04",
   "nom": "Accueil A2",
   "equipe": "e2",
   "zone": "T1",
   "zoneAff": "Zone A",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Recyclage"
  },
  {
   "id": "p05",
   "nom": "Orientation A",
   "equipe": "e2",
   "zone": "T1",
   "zoneAff": "Zone A",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Info"
  },
  {
   "id": "p06",
   "nom": "Contrôle A",
   "equipe": "e2",
   "zone": "T1",
   "zoneAff": "Zone A",
   "effectif": 3,
   "penibilite": 3,
   "renfort": "Contrôle"
  },
  {
   "id": "p07",
   "nom": "Accueil B1",
   "equipe": "e3",
   "zone": "T2",
   "zoneAff": "Zone B",
   "effectif": 4,
   "penibilite": 3,
   "renfort": "Recyclage"
  },
  {
   "id": "p08",
   "nom": "Orientation B",
   "equipe": "e3",
   "zone": "T2",
   "zoneAff": "Zone B",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Info"
  },
  {
   "id": "p09",
   "nom": "Contrôle B",
   "equipe": "e3",
   "zone": "T2",
   "zoneAff": "Zone B",
   "effectif": 3,
   "penibilite": 3,
   "renfort": "Contrôle"
  },
  {
   "id": "p10",
   "nom": "Comptoir C1",
   "equipe": "e4",
   "zone": "Arrivée",
   "zoneAff": "Zone C",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Rotation A/B"
  },
  {
   "id": "p11",
   "nom": "Comptoir C2",
   "equipe": "e4",
   "zone": "Arrivée",
   "zoneAff": "Zone C",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Recyclage"
  },
  {
   "id": "p12",
   "nom": "Orientation C",
   "equipe": "e4",
   "zone": "Arrivée",
   "zoneAff": "Zone C",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Info"
  },
  {
   "id": "p13",
   "nom": "Comptoir D1",
   "equipe": "e5",
   "zone": "Transit",
   "zoneAff": "Zone D",
   "effectif": 3,
   "penibilite": 2,
   "renfort": "Rotation C/D"
  },
  {
   "id": "p14",
   "nom": "Contrôle D",
   "equipe": "e5",
   "zone": "Transit",
   "zoneAff": "Zone D",
   "effectif": 3,
   "penibilite": 3,
   "renfort": "Contrôle"
  }
 ],
 "agents": [
  {
   "id": "a01",
   "nom": "Yassine Alaoui",
   "qualifications": [
    "p01",
    "p04",
    "p05"
   ],
   "actif": true
  },
  {
   "id": "a02",
   "nom": "Salma Benali",
   "qualifications": [
    "p02",
    "p06",
    "p08"
   ],
   "actif": true
  },
  {
   "id": "a03",
   "nom": "Karim Ouali",
   "qualifications": [
    "p03",
    "p05",
    "p07",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a04",
   "nom": "Nadia Fassi",
   "qualifications": [
    "p03",
    "p07",
    "p06",
    "p11"
   ],
   "actif": true
  },
  {
   "id": "a05",
   "nom": "Youssef Bakkali",
   "qualifications": [
    "p03",
    "p14",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a06",
   "nom": "Hajar Bennis",
   "qualifications": [
    "p03",
    "p09",
    "p11",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a07",
   "nom": "Mehdi Tazi",
   "qualifications": [
    "p04"
   ],
   "actif": true
  },
  {
   "id": "a08",
   "nom": "Imane Chraibi",
   "qualifications": [
    "p04",
    "p14",
    "p07"
   ],
   "actif": true
  },
  {
   "id": "a09",
   "nom": "Omar Skalli",
   "qualifications": [
    "p04",
    "p05",
    "p13",
    "p03"
   ],
   "actif": true
  },
  {
   "id": "a10",
   "nom": "Rania Lahlou",
   "qualifications": [
    "p05",
    "p12",
    "p01",
    "p03",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a11",
   "nom": "Anas Bekkali",
   "qualifications": [
    "p05",
    "p03",
    "p02",
    "p13"
   ],
   "actif": true
  },
  {
   "id": "a12",
   "nom": "Sofia Naciri",
   "qualifications": [
    "p05",
    "p03"
   ],
   "actif": true
  },
  {
   "id": "a13",
   "nom": "Hamza Bouzid",
   "qualifications": [
    "p06",
    "p02",
    "p13"
   ],
   "actif": true
  },
  {
   "id": "a14",
   "nom": "Zineb Kettani",
   "qualifications": [
    "p06",
    "p02"
   ],
   "actif": true
  },
  {
   "id": "a15",
   "nom": "Rachid Amrani",
   "qualifications": [
    "p06",
    "p02",
    "p11",
    "p13",
    "p08"
   ],
   "actif": true
  },
  {
   "id": "a16",
   "nom": "Loubna Sabri",
   "qualifications": [
    "p07"
   ],
   "actif": true
  },
  {
   "id": "a17",
   "nom": "Tarik El Fassi",
   "qualifications": [
    "p07",
    "p12",
    "p05",
    "p11"
   ],
   "actif": true
  },
  {
   "id": "a18",
   "nom": "Ghita Belkacem",
   "qualifications": [
    "p07",
    "p13",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a19",
   "nom": "Adil Moutaouakil",
   "qualifications": [
    "p07",
    "p12",
    "p04",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a20",
   "nom": "Nisrine Hakimi",
   "qualifications": [
    "p08",
    "p09"
   ],
   "actif": true
  },
  {
   "id": "a21",
   "nom": "Reda Zeroual",
   "qualifications": [
    "p08",
    "p03"
   ],
   "actif": true
  },
  {
   "id": "a22",
   "nom": "Wafa Benjelloun",
   "qualifications": [
    "p08",
    "p02",
    "p10",
    "p07"
   ],
   "actif": true
  },
  {
   "id": "a23",
   "nom": "Ilyas Mansouri",
   "qualifications": [
    "p09",
    "p02",
    "p14"
   ],
   "actif": true
  },
  {
   "id": "a24",
   "nom": "Salima Riahi",
   "qualifications": [
    "p09",
    "p06",
    "p03",
    "p01",
    "p08"
   ],
   "actif": true
  },
  {
   "id": "a25",
   "nom": "Bilal Chraibi",
   "qualifications": [
    "p09",
    "p01",
    "p07"
   ],
   "actif": true
  },
  {
   "id": "a26",
   "nom": "Amal Berrada",
   "qualifications": [
    "p10",
    "p14",
    "p02",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a27",
   "nom": "Othmane Kabbaj",
   "qualifications": [
    "p10",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a28",
   "nom": "Meriem Sbai",
   "qualifications": [
    "p10",
    "p05"
   ],
   "actif": true
  },
  {
   "id": "a29",
   "nom": "Hatim Zouiten",
   "qualifications": [
    "p11",
    "p13",
    "p02",
    "p03"
   ],
   "actif": true
  },
  {
   "id": "a30",
   "nom": "Kenza Alami",
   "qualifications": [
    "p11",
    "p06",
    "p08",
    "p02"
   ],
   "actif": true
  },
  {
   "id": "a31",
   "nom": "Soufiane Ghali",
   "qualifications": [
    "p11",
    "p01",
    "p13"
   ],
   "actif": true
  },
  {
   "id": "a32",
   "nom": "Asmae Rifi",
   "qualifications": [
    "p12",
    "p03",
    "p06"
   ],
   "actif": true
  },
  {
   "id": "a33",
   "nom": "Marouane Chaoui",
   "qualifications": [
    "p12",
    "p14",
    "p03",
    "p05"
   ],
   "actif": true
  },
  {
   "id": "a34",
   "nom": "Hind Belghiti",
   "qualifications": [
    "p12",
    "p04",
    "p13",
    "p06",
    "p10"
   ],
   "actif": true
  },
  {
   "id": "a35",
   "nom": "Nabil Ouazzani",
   "qualifications": [
    "p13",
    "p02",
    "p07",
    "p04",
    "p05"
   ],
   "actif": true
  },
  {
   "id": "a36",
   "nom": "Sara Bekkour",
   "qualifications": [
    "p13",
    "p04",
    "p05",
    "p08"
   ],
   "actif": true
  },
  {
   "id": "a37",
   "nom": "Ayoub Lemrani",
   "qualifications": [
    "p13",
    "p07",
    "p04"
   ],
   "actif": true
  },
  {
   "id": "a38",
   "nom": "Fatima Zahra Haddad",
   "qualifications": [
    "p14",
    "p01",
    "p04",
    "p13"
   ],
   "actif": true
  },
  {
   "id": "a39",
   "nom": "Mounir Tlemcani",
   "qualifications": [
    "p14",
    "p09"
   ],
   "actif": true
  },
  {
   "id": "a40",
   "nom": "Yasmine Kholti",
   "qualifications": [
    "p14"
   ],
   "actif": true
  }
 ]
};
