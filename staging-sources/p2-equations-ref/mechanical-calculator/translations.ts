export const translations = {
  fr: {
    ui: {
        'Mechanical Calculations': 'Calculs de Génie Mécanique',
        'Back': 'Retour',
        'Units:': 'Unités:',
        'Calculate': 'Calculer',
        'Generate Report': 'Générer un Rapport',
        'Explain Result (AI)': 'Expliquer le Résultat (IA)',
        'Results:': 'Résultats:',
        'Formula:': 'Formule:',
        'Notes:': 'Notes:',
        'Coming Soon': 'Bientôt Disponible',
        'Invalid number for': 'Numéro invalide pour',
        'Please fill all fields': 'Veuillez remplir tous les champs.',
        'Unknown calculation error': 'Erreur de calcul inconnue.',
        'AI Explanation:': 'Explication IA:',
        'Gemini is thinking...': 'Gemini réfléchit...',
        'Close': 'Fermer',
        'Search calculators & tables...': 'Rechercher des calculateurs & tables...',
        'Favorites': 'Favoris',
        'No Favorites Yet': 'Aucun favori pour le moment',
        'Click the star on any calculator or table to add it here.': "Cliquez sur l'étoile sur un calculateur ou un tableau pour l'ajouter ici.",
        'Add to favorites': 'Ajouter aux favoris',
        'Remove from favorites': 'Retirer des favoris',
        'Clear': 'Effacer',
        'Search Results': 'Résultats de Recherche',
        'Standards:': 'Normes:',
    },
    chapters: {
      'material-properties': 'Propriétés des Matériaux',
      'mechanics-of-materials': 'Mécanique des Matériaux',
      'machine-elements': 'Éléments de Machines',
      'fluid-mechanics': 'Mécanique des Fluides',
      'thermodynamics': 'Thermodynamique',
      'hvac-energy': 'CVC & Énergie',
      'power-transmission': 'Transmission de Puissance',
      'vibrations-dynamics': 'Vibrations & Dynamique',
      'manufacturing-processes': 'Procédés de Fabrication',
      'tools-reference': 'Outils & Tables de Référence',
    },
    standards: {
      'AISC': { name: 'AISC', description: "American Institute of Steel Construction. Publie les spécifications et manuels pour les bâtiments en acier de construction." },
      'ASME B36.10M': { name: 'ASME B36.10M', description: "Norme pour les tuyaux en acier forgé soudés et sans soudure. Couvre la standardisation des dimensions des tuyaux en acier." },
      'ASME B16.5': { name: 'ASME B16.5', description: "Norme sur les brides de tuyauterie et les raccords à brides couvrant les classes de pression-température, les matériaux, les dimensions, les tolérances, le marquage et les essais." },
      'ISO 286': { name: 'ISO 286', description: "Système ISO de limites et d'ajustements. Fournit un système coordonné de tolérances pour les produits d'ingénierie." },
      'ISO 261 / 965': { name: 'ISO 261 / 965', description: "Normes pour les filetages métriques à usage général, définissant leur profil de base, leurs diamètres et leurs pas." },
      'ISO 1302': { name: 'ISO 1302', description: "Spécifications géométriques des produits (GPS) — Indication de l'état de surface dans la documentation technique de produits." },
      'AGMA 2001': { name: 'AGMA 2001', description: "Norme de l'American Gear Manufacturers Association pour les facteurs de classification fondamentaux et les méthodes de calcul pour les dents d'engrenages droits et hélicoïdaux à développante." },
      'ASHRAE': { name: 'ASHRAE', description: "American Society of Heating, Refrigerating and Air-Conditioning Engineers. Publie des normes pour la conception et la construction de systèmes CVC&R." },
      'AWS D1.1': { name: 'AWS D1.1', description: "Code de soudage structurel de l'American Welding Society pour l'acier. Régit la conception et les procédures de soudage." },
      'ISO 5167': { name: 'ISO 5167', description: "Mesurage de débit des fluides au moyen d'appareils déprimogènes insérés dans des conduites en charge de section circulaire." },
      'ASME B17.1': { name: 'ASME B17.1', description: "Norme pour les clavettes et les rainures de clavette. Définit les dimensions, les tolérances et les matériaux pour les clavettes parallèles, coniques et Woodruff." },
      'ASTM E140': { name: 'ASTM E140', description: "Tables de conversion de dureté normalisées pour les métaux, établissant la relation entre les duretés Brinell, Vickers, Rockwell, etc." },
      "Machinery's Handbook": { name: "Machinery's Handbook", description: "Un livre de référence complet pour le génie mécanique, fournissant des données et des formules pour la conception et la fabrication." },
      'SMI': { name: 'SMI', description: "Spring Manufacturers Institute. Fournit des normes et des ressources techniques pour la conception et la fabrication de ressorts." },
      'ASME B1.1': { name: 'ASME B1.1', description: "Norme pour les filetages unifiés en pouces (UN et UNR), définissant les séries de filets, les classes et les dimensions." },
      'ASME BPVC Sec. VIII': { name: 'ASME BPVC Sec. VIII', description: "Code ASME pour les chaudières et appareils à pression, Section VIII fournit les règles pour la construction des appareils à pression." },
      'SMACNA': { name: 'SMACNA', description: "Sheet Metal and Air Conditioning Contractors' National Association. Publie des normes pour la fabrication de tôles." },
      'ASME B106.1M': { name: 'ASME B106.1M', description: "Conception des arbres de transmission. Une norme qui fournit des directives pour la conception des arbres de transmission." },
      'SAE J429': { name: 'SAE J429', description: "Exigences mécaniques et matérielles pour les fixations mécaniques." },
      'ISO 898-1': { name: 'ISO 898-1', description: "Caractéristiques mécaniques des éléments de fixation en acier au carbone et en acier allié — Partie 1: Vis, goujons et tiges filetées." },
      'ISO 7902': { name: 'ISO 7902', description: "Paliers lisses hydrodynamiques en régime permanent — Paliers cylindriques circulaires." },
    },
    calculators: {
        journalBearingSommerfeld: {
            title: "Palier Lisse (Nombre de Sommerfeld)",
            description: "Calculez le nombre de Sommerfeld adimensionnel pour caractériser la performance des paliers lisses.",
            inputs: { viscosity: 'Viscosité Dynamique (μ)', speed: 'Vitesse de Rotation (N)', radius: 'Rayon du Tourillon (r)', length: 'Longueur du Palier (L)', clearance: 'Jeu Radial (c)', load: 'Charge Radiale (W)' },
            outputs: { pressure: 'Pression du Palier (P)', sommerfeld: 'Nombre de Sommerfeld (S)' },
            notes: "Un nombre de Sommerfeld plus bas indique un palier plus fortement chargé. N dans la formule est en tours par seconde. Le calculateur gère la conversion depuis les tr/min."
        },
        pressTonnagePunching: {
            title: "Tonnage de Presse pour Poinçonnage",
            description: "Calculez la force requise pour poinçonner un trou dans une feuille de matériau.",
            inputs: { perimeter: 'Périmètre du Poinçon', thickness: "Épaisseur du Matériau", shearStrength: 'Résistance au Cisaillement du Matériau' },
            outputs: { punchingForce: 'Force de Poinçonnage Requise' },
            notes: "Calcule la force requise pour cisailler le matériau. N'inclut pas la force nécessaire pour retirer le matériau du poinçon. Assurez-vous que la résistance au cisaillement est appropriée pour le matériau."
        },
        materialRemovalRate: {
            title: "Taux d'Enlèvement de Matière (MRR)",
            description: "Calculez le volume de matière enlevé par unité de temps dans une opération d'usinage (fraisage).",
            inputs: { cuttingWidth: 'Profondeur de Coupe Radiale (Largeur)', cuttingDepth: 'Profondeur de Coupe Axiale', feedRate: "Vitesse d'Avance" },
            outputs: { mrr: "Taux d'Enlèvement de Matière (MRR)" },
            notes: "Pour les opérations de fraisage. Le résultat est souvent exprimé en centimètres cubes ou pouces cubes par minute."
        },
        asmeShaftDesign: {
            title: "Conception d'Arbre (ASME)",
            description: "Calculez le diamètre d'arbre requis selon le code ASME, en tenant compte du moment de flexion et du couple combinés avec les facteurs de fatigue.",
            inputs: { bendingMoment: 'Moment de Flexion (M)', torque: 'Couple (T)', ultimateStrength: 'Résistance à la Rupture (Sut)', yieldStrength: "Limite d'Élasticité (Sy)", shockFactor: 'Facteur Choc/Fatigue pour Flexion (Km)', fatigueFactor: 'Facteur Choc/Fatigue pour Torsion (Kt)' },
            outputs: { shaftDiameter: "Diamètre d'Arbre Requis (d)" },
            notes: "Calcule le diamètre en utilisant l'équation ASME. Km et Kt sont des facteurs combinés de choc et de fatigue. La contrainte de cisaillement admissible (τ_adm) est la plus faible de 0.18*Sut ou 0.3*Sy."
        },
        vBeltLength: {
            title: "Longueur de Courroie et Angle d'Enroulement",
            description: "Calculez la longueur de courroie requise et l'angle d'enroulement sur chaque poulie pour une transmission par courroie ouverte.",
            inputs: { largeDiameter: 'Diamètre Grande Poulie (D)', smallDiameter: 'Diamètre Petite Poulie (d)', centerDistance: 'Entraxe (C)' },
            outputs: { beltLength: 'Longueur de Courroie (L)', wrapAngleSmall: "Angle d'Enroulement Petite Poulie (θs)", wrapAngleLarge: "Angle d'Enroulement Grande Poulie (θl)" },
            notes: "Calcule la longueur exacte de la courroie pour un système à deux poulies ouvert. L'angle d'enroulement est important pour la friction et la transmission de puissance.",
        },
        sheetMetalBendAllowance: {
            title: 'Allowance de Pliage de Tôle',
            description: 'Calculez la longueur développée (allowance) et la déduction de pliage pour le pliage de tôle.',
            inputs: { bendAngle: 'Angle de Pli (A)', thickness: 'Épaisseur du Matériau (T)', radius: 'Rayon de Pliage Intérieur (R)', kFactor: 'Facteur K' },
            outputs: { bendAllowance: 'Allowance de Pliage (BA)', bendDeduction: 'Déduction de Pliage (BD)' },
            notes: 'Le facteur K varie généralement de 0.33 (matériaux tendres) à 0.5 (matériaux durs). 0.446 est une valeur par défaut courante.',
        },
        pressureVesselStress: {
            title: 'Contrainte Récipient Pression (Paroi Mince)',
            description: "Calculez la contrainte circonférentielle et axiale (longitudinale) dans un récipient à pression cylindrique à paroi mince.",
            inputs: { pressure: 'Pression Interne (P)', radius: 'Rayon Interne (r)', thickness: 'Épaisseur de Paroi (t)' },
            outputs: { hoopStress: 'Contrainte Circonférentielle (σ_h)', axialStress: 'Contrainte Axiale (σ_a)' },
            notes: "Ce calcul est valide pour les récipients à paroi mince où le rapport rayon/épaisseur (r/t) est supérieur à 10."
        },
        gearBendingStressLewis: {
            title: "Contrainte de Flexion d'Engrenage (Formule Lewis)",
            description: "Estimez la contrainte de flexion à la racine d'une dent d'engrenage en utilisant la formule de Lewis.",
            inputs: { tangentialLoad: 'Charge Tangentielle (Wt)', faceWidth: 'Largeur de Dent (F)', module: 'Module Métrique (m)', lewisFactor: 'Facteur de Forme de Lewis (Y)' },
            outputs: { bendingStress: 'Contrainte de Flexion (σ_b)' },
            notes: "Une méthode historique et simplifiée pour l'analyse des contraintes. Le facteur de forme de Lewis (Y) se trouve dans des tables de référence basées sur le nombre de dents et l'angle de pression. Ne tient pas compte de la concentration de contraintes."
        },
        pressFitStresses: {
            title: "Contraintes d'Ajustement Serré",
            description: "Calculez la pression de contact et les contraintes pour un ajustement avec serrage entre un moyeu et un arbre.",
            inputs: { shaftOuterDia: "Diamètre Ext. Arbre (d_s)", hubInnerDia: 'Diamètre Int. Moyeu (d_h)', hubOuterDia: 'Diamètre Ext. Moyeu (D_h)', shaftModulus: "Module d'Young Arbre (E_s)", hubModulus: "Module d'Young Moyeu (E_h)", shaftPoisson: "Coeff. Poisson Arbre (ν_s)", hubPoisson: "Coeff. Poisson Moyeu (ν_h)" },
            outputs: { contactPressure: 'Pression de Contact (P)', hubTangentialStress: 'Contrainte Tangentielle Moyeu (σ_t,h)', shaftTangentialStress: 'Contrainte Tangentielle Arbre (σ_t,s)' },
            notes: "Calcule les contraintes en fonction de l'interférence diamétrale (δ = d_s - d_h). La contrainte tangentielle est maximale à la surface intérieure."
        },
        helicalSpringDesign: {
            title: "Conception de Ressort Hélicoïdal",
            description: "Calculez les paramètres de conception clés pour un ressort de compression hélicoïdal.",
            inputs: { outerDiameter: 'Diamètre Extérieur (OD)', wireDiameter: 'Diamètre du Fil (d)', shearModulus: 'Module de Cisaillement (G)', axialForce: 'Force Axiale (F)', activeCoils: 'Nombre de Spires Actives (Na)' },
            outputs: { springIndex: 'Indice du Ressort (C)', wahlFactor: 'Facteur de Wahl (K)', shearStress: 'Contrainte de Cisaillement (τ)', deflection: 'Flèche (δ)' },
            notes: "Calcule le facteur de correction de contrainte de Wahl (K) pour l'effet de courbure. Le module de cisaillement commun pour l'acier est d'environ 80 GPa."
        },
        heatExchangerLMTD: {
            title: "Échangeur de Chaleur (DTML)",
            description: "Calculez la Différence de Température Moyenne Logarithmique pour un échangeur de chaleur.",
            inputs: { thIn: 'Temp Entrée Fluide Chaud (Th,in)', thOut: 'Temp Sortie Fluide Chaud (Th,out)', tcIn: 'Temp Entrée Fluide Froid (Tc,in)', tcOut: 'Temp Sortie Fluide Froid (Tc,out)', flowType: "Type d'Écoulement" },
            outputs: { deltaT1: 'Diff. Temp Extrémité 1 (ΔT₁)', deltaT2: 'Diff. Temp Extrémité 2 (ΔT₂)', lmtd: 'DTML' },
            notes: "La DTML est un paramètre clé pour la conception des échangeurs de chaleur. Assurez-vous que les températures sont physiquement possibles (ex: Th,in > Th,out).",
            options: { counter: 'Contre-courant', parallel: 'Co-courant' }
        },
        weldStrengthFillet: {
            title: "Résistance de Soudure (d'Angle)",
            description: "Calculez la charge maximale admissible pour une soudure d'angle en cisaillement en fonction de sa taille et de sa longueur.",
            inputs: { weldSize: "Taille du Cordon (a)", weldLength: 'Longueur Totale de Soudure (L)', allowableStress: 'Contrainte de Cisaillement Admissible (τ_adm)' },
            outputs: { throat: 'Gorge de Soudure (t_eff)', area: 'Aire de Soudure (A_w)', maxForce: 'Force Admissible Max (F_max)' },
            notes: "Ce calcul est pour une soudure d'angle chargée en cisaillement. La gorge efficace est 0.707 fois la taille du cordon pour une soudure d'angle standard à 45°."
        },
        orificePlateFlowRate: {
            title: "Débit à Plaque à Orifice",
            description: "Calculez le débit volumétrique d'un fluide à l'aide d'une plaque à orifice.",
            inputs: { orificeDiameter: "Diamètre de l'Orifice (d)", pipeDiameter: 'Diamètre Interne du Tuyau (D)', pressureDrop: 'Chute de Pression (ΔP)', density: 'Masse Volumique du Fluide (ρ)', dischargeCoeff: 'Coefficient de Décharge (Cd)' },
            outputs: { betaRatio: 'Rapport Bêta (β)', flowRate: 'Débit (Q)' },
            notes: "Le coefficient de décharge (Cd) dépend de la géométrie et du nombre de Reynolds. Une valeur typique pour les orifices à arêtes vives est d'environ 0,61."
        },
        thermalExpansion: {
            title: 'Dilatation Thermique Linéaire',
            description: "Calculez la variation de longueur d'un matériau due à un changement de température.",
            inputs: { alpha: 'Coefficient de Dilatation Thermique (α)', length: 'Longueur Originale (L₀)', deltaT: 'Changement de Température (ΔT)' },
            outputs: { deltaL: 'Variation de Longueur (ΔL)' },
            notes: "Le coefficient α est souvent donné en μm/(m·°C) ou 10⁻⁶/°C. Entrez seulement la partie numérique (ex: 12 pour l'acier)."
        },
        densityCalculator: {
            title: 'Densité, Masse & Volume',
            description: 'Calculez la densité, la masse ou le volume. Laissez un champ vide pour le calculer.',
            inputs: { mass: 'Masse (m)', volume: 'Volume (V)', density: 'Densité (ρ)' },
            outputs: { result: 'Valeur Calculée' },
            notes: "Fournissez exactement deux valeurs pour calculer la troisième. L'unité du résultat correspondra à celle du champ vide."
        },
        axialStressStrain: {
            title: 'Contrainte & Déformation Axiale',
            description: 'Calculez la contrainte et la déformation axiale dans un membre chargé uniaxialement.',
            inputs: { force: 'Force Axiale (F)', area: 'Aire de Section (A)', modulus: "Module d'Young (E)" },
            outputs: { stress: 'Contrainte Axiale (σ)', strain: 'Déformation Axiale (ε)' },
            notes: "Assurez-vous que le matériau reste dans sa limite élastique. 1 GPa = 1000 MPa."
        },
        mohrsCircle: {
            title: "Cercle de Mohr (Contrainte 2D)",
            description: "Calculez les contraintes principales, la contrainte de cisaillement maximale et l'orientation à partir d'un état de contrainte 2D.",
            inputs: { sigmaX: 'Contrainte Normale σx', sigmaY: 'Contrainte Normale σy', tauXY: 'Contrainte de Cisaillement τxy' },
            outputs: { sigma1: 'Contrainte Principale σ₁', sigma2: 'Contrainte Principale σ₂', tauMax: 'Cisaillement Max τ_max', angle: 'Angle Principal θp' },
            notes: "L'angle θp est la rotation antihoraire de la face x au plan principal."
        },
        thickWalledCylinderStresses: {
            title: "Contraintes dans un Cylindre à Paroi Épaisse",
            description: "Calculez les contraintes radiales et circonférentielles dans un cylindre à paroi épaisse sous pression interne et externe (équations de Lamé).",
            inputs: { innerRadius: 'Rayon Intérieur (a)', outerRadius: 'Rayon Extérieur (b)', internalPressure: 'Pression Interne (Pi)', externalPressure: 'Pression Externe (Po)', radiusOfInterest: "Rayon d'Intérêt (r)" },
            outputs: { hoopStress: 'Contrainte Circonférentielle (σ_θ)', radialStress: 'Contrainte Radiale (σ_r)' },
            notes: "Le rayon 'r' doit être entre le rayon intérieur et extérieur. Suppose un matériau homogène, isotrope et élastique."
        },
        boltShearStress: {
            title: "Contrainte de Cisaillement de Boulon/Goupille",
            description: "Calculez la contrainte de cisaillement dans un boulon ou une goupille sous une charge de cisaillement.",
            inputs: { force: 'Force de Cisaillement (F)', diameter: 'Diamètre Boulon/Goupille (d)', shearPlanes: 'Nombre de Plans de Cisaillement' },
            outputs: { shearStress: 'Contrainte de Cisaillement (τ)' },
            notes: "Le nombre de plans de cisaillement est 1 pour le cisaillement simple, 2 pour le double cisaillement."
        },
        columnBucklingAISC: {
            title: "Flambage de Colonne (AISC)",
            description: "Calculez la contrainte de compression admissible pour une colonne en acier selon les normes AISC.",
            inputs: { yieldStrength: "Limite d'Élasticité (Fy)", modulus: "Module d'Young (E)", effectiveLength: 'Longueur Efficace (KL)', radiusOfGyration: 'Rayon de Giration (r)' },
            outputs: { slendernessRatio: "Rapport d'Élancem ent (KL/r)", columnConstant: 'Constante de Colonne (Cc)', allowableStress: 'Contrainte Admissible (σ_adm)' },
            notes: "Calcule la contrainte admissible basée sur les formules AISC pour les colonnes longues et courtes/intermédiaires."
        },
    },
    tables: {
        boltGrades: {
            title: "Grades de Boulons & Résistance (SAE & ISO)",
            headers: ['Grade/Classe', 'Système', 'Résistance Éprouvée (MPa)', "Limite d'Élasticité (MPa)", 'Résistance à la Traction (MPa)'],
        },
        frictionCoefficients: {
            title: 'Coefficients de Frottement',
            headers: ['Matériau 1', 'Matériau 2', 'Frottement Statique (μs)', 'Frottement Cinétique (μk)'],
        },
        densityOfMaterials: {
            title: "Densité des Matériaux Courants",
            headers: ['Matériau', 'Densité (kg/m³)', 'Densité (lb/ft³)'],
        },
        stressConcentrationFactors: {
            title: 'Facteurs de Concentration de Contrainte (Kt)',
            headers: ['Géométrie', 'Type de Contrainte', 'Kt (plage approximative)'],
            rows: {
                0: "Arbre rond avec congé",
                1: "Arbre rond avec congé",
                2: "Arbre rond avec trou transversal",
                3: "Barre plate avec congé",
                4: "Barre plate avec trou central",
            }
        },
        thermalExpansionCoefficients: {
            title: 'Coefficients de Dilatation Thermique',
            headers: ['Matériau', 'Coefficient (α) [μm/(m·°C)]', 'Coefficient (α) [μin/(in·°F)]'],
        },
        vBeltCrossSections: {
            title: 'Sections Transversales de Courroies Trapézoïdales Standard',
            headers: ['Section', 'Largeur Supérieure (mm)', 'Largeur Supérieure (in)', 'Hauteur (mm)', 'Hauteur (in)'],
        },
        lewisFormFactor: {
            title: 'Facteur de Forme de Lewis (Y) pour Engrenages',
            headers: ['Nb. de Dents', 'Y (20° Pleine Prof.)', 'Y (14.5° Pleine Prof.)'],
        },
        thermalConductivity: {
            title: 'Conductivité Thermique des Matériaux',
            headers: ['Matériau', 'Conductivité (k) [W/m·K]'],
        },
        unifiedScrewThreads: {
          title: 'Filetages Unifiés (UNC/UNF)',
          headers: ['Taille', 'Filets par Pouce', 'Diamètre Majeur (in)', 'Diamètre Mineur (in)'],
        },
        springMaterials: {
          title: 'Matériaux Courants pour Ressorts',
          headers: ['Matériau', 'Module de Cisaillement (G, GPa)', 'Usage Typique'],
          rows: {
            0: 'Ressorts à haute contrainte et longue durée de vie',
            1: 'Usage général, économique',
            2: 'Applications à faible contrainte, charge statique',
            3: 'Résistance à la corrosion, températures élevées',
            4: 'Bonne conductivité, faible contrainte',
          }
        },
        commonMaterials: {
            title: 'Propriétés des Métaux Courants',
            headers: ["Matériau", "Module d'Young (GPa)", "Limite d'Élasticité (MPa)", "Densité (kg/m³)"],
        },
        momentOfInertia: {
            title: "Moment d'Inertie pour Formes Courantes",
            headers: ["Forme", "Formule (I)", "Description"],
        },
        iBeamDimensions: {
            title: "Dimensions des Poutres en I Courantes (Profilé W)",
            headers: ['Désignation', 'Aire (mm²)', 'Hauteur (mm)', 'Épais. Âme (mm)', 'Larg. Semelle (mm)', 'Épais. Semelle (mm)', 'I_x (10⁶ mm⁴)'],
        },
        flangeDimensions: {
            title: "Dimensions des Brides ASME Classe 150",
            headers: ['NPS', 'Dia. Extérieur (mm)', 'Dia. Cercle Boulons (mm)', 'Nb. Boulons', 'Taille Boulon'],
        },
        isoFitsAndTolerances: {
            title: "Ajustements et Tolérances ISO (Base Alésage H7)",
            headers: ['Tolérance Arbre', "Type d'Ajustement", 'Description'],
            rows: {
                0: "Glisse facilement, pour de grandes variations de température.",
                1: "Ajustement glissant standard, jeu minimal.",
                2: "Pour un positionnement précis, nécessite une légère pression pour l'assemblage.",
                3: "Assemblage permanent, nécessite une force importante ou de la chaleur."
            }
        },
        structuralSteelProperties: {
            title: "Propriétés de l'Acier de Construction",
            headers: ['Grade', "Module d'Young (E, GPa)", "Limite d'Élasticité (Fy, MPa)", "Résistance Ultime (Fu, MPa)"],
        },
        parallelKeyDimensions: {
          title: "Dimensions des Clavettes Parallèles",
          headers: ['Diamètre Nominal Arbre Au-dessus (mm)', 'Jusqu\'à (mm)', 'Largeur Clavette (mm)', 'Hauteur Clavette (mm)'],
        },
        cChannelDimensions: {
          title: "Dimensions des Profilés en U (AISC)",
          headers: ['Désignation', 'Aire (mm²)', 'Hauteur (mm)', 'Épais. Âme (mm)', 'Larg. Semelle (mm)', 'I_x (10⁶ mm⁴)'],
        },
        hardnessConversion: {
          title: "Conversion de Dureté",
          headers: ['Brinell (HBW)', 'Rockwell C (HRC)', 'Rockwell B (HRB)', 'Vickers (HV)'],
        },
        pipeSchedules: { title: "Dimensions Courantes de Tuyauterie" },
        isoMetricScrews: { title: "Pas de Vis Métriques ISO" },
        surfaceRoughness: { title: "Symboles de Rugosité de Surface (Ra)" }
    }
  },
  ar: {
    ui: {
        'Mechanical Calculations': 'الحسابات الهندسية الميكانيكية',
        'Back': 'عودة',
        'Units:': 'الوحدات:',
        'Calculate': 'احسب',
        'Generate Report': 'إنشاء تقرير',
        'Explain Result (AI)': 'شرح النتيجة (AI)',
        'Results:': 'النتائج:',
        'Formula:': 'المعادلة:',
        'Notes:': 'ملاحظات:',
        'Coming Soon': 'قريباً',
        'Invalid number for': 'رقم غير صالح لـ',
        'Please fill all fields': 'يرجى ملء جميع الحقول.',
        'Unknown calculation error': 'حدث خطأ غير معروف في الحساب.',
        'AI Explanation:': 'شرح الذكاء الاصطناعي:',
        'Gemini is thinking...': '...Gemini يفكر',
        'Close': 'إغلاق',
        'Search calculators & tables...': 'ابحث في الآلات الحاسبة والجداول...',
        'Favorites': 'المفضلة',
        'No Favorites Yet': 'لا توجد مفضلات بعد',
        'Click the star on any calculator or table to add it here.': 'انقر على النجمة في أي آلة حاسبة أو جدول لإضافتها هنا.',
        'Add to favorites': 'إضافة إلى المفضلة',
        'Remove from favorites': 'إزالة من المفضلة',
        'Clear': 'مسح',
        'Search Results': 'نتائج البحث',
        'Standards:': 'المعايير:',
    },
    chapters: {
      'material-properties': 'خصائص المواد',
      'mechanics-of-materials': 'ميكانيكا المواد',
      'machine-elements': 'عناصر الآلات',
      'fluid-mechanics': 'ميكانيكا الموائع',
      'thermodynamics': 'الديناميكا الحرارية',
      'hvac-energy': 'التدفئة والتهوية والطاقة',
      'power-transmission': 'نقل الطاقة',
      'vibrations-dynamics': 'الاهتزازات والديناميكيات',
      'manufacturing-processes': 'عمليات التصنيع',
      'tools-reference': 'أدوات وجداول مرجعية',
    },
    standards: {
      'AISC': { name: 'AISC', description: "المعهد الأمريكي لتشييد الصلب. ينشر مواصفات ودلائل المباني الفولاذية الإنشائية." },
      'ASME B36.10M': { name: 'ASME B36.10M', description: "معيار لأنابيب الصلب المطاوع الملحومة وغير الملحومة. يغطي توحيد أبعاد أنابيب الصلب." },
      'ASME B16.5': { name: 'ASME B16.5', description: "معيار فلنجات الأنابيب والتجهيزات ذات الشفاه الذي يغطي تقديرات الضغط ودرجة الحرارة والمواد والأبعاد والتفاوتات ووضع العلامات والاختبار." },
      'ISO 286': { name: 'ISO 286', description: "نظام ISO للحدود والتوافقات. يوفر نظامًا منسقًا للتفاوتات للمنتجات الهندسية." },
      'ISO 261 / 965': { name: 'ISO 261 / 965', description: "معايير للمسامير اللولبية المترية ذات الأغراض العامة، تحدد شكلها الأساسي وأقطارها وخطواتها." },
      'ISO 1302': { name: 'ISO 1302', description: "المواصفات الهندسية للمنتجات (GPS) — بيان نسيج السطح في وثائق المنتجات التقنية." },
      'AGMA 2001': { name: 'AGMA 2001', description: "معيار الجمعية الأمريكية لمصنعي التروس لعوامل التقييم الأساسية وطرق الحساب لأسنان التروس المستقيمة والحلزونية." },
      'ASHRAE': { name: 'ASHRAE', description: "الجمعية الأمريكية لمهندسي التدفئة والتبريد وتكييف الهواء. تنشر معايير لتصميم وبناء أنظمة التدفئة والتهوية وتكييف الهواء والتبريد." },
      'AWS D1.1': { name: 'AWS D1.1', description: "كود اللحام الإنشائي للصلب من جمعية اللحام الأمريكية. يحكم تصميم وإجراءات اللحام." },
      'ISO 5167': { name: 'ISO 5167', description: "قياس تدفق الموائع عن طريق أجهزة فرق الضغط المدرجة في قنوات ذات مقطع عرضي دائري تعمل بشكل كامل." },
      'ASME B17.1': { name: 'ASME B17.1', description: "معيار للخوابير ومجاري الخوابير. يحدد الأبعاد والتفاوتات والمواد للخوابير المتوازية والمستدقة والوودروف." },
      'ASTM E140': { name: 'ASTM E140', description: "جداول تحويل الصلادة القياسية للمعادن للعلاقة بين صلادة برينل وفيكرز وروكويل، إلخ." },
      "Machinery's Handbook": { name: "Machinery's Handbook", description: "كتاب مرجعي شامل للهندسة الميكانيكية، يوفر بيانات وصيغ للتصميم والتصنيع." },
      'SMI': { name: 'SMI', description: "معهد مصنعي النوابض. يوفر معايير وموارد تقنية لتصميم وتصنيع النوابض." },
      'ASME B1.1': { name: 'ASME B1.1', description: "معيار للمسامير اللولبية الموحدة بالبوصة (UN و UNR)، يحدد سلاسل اللوالب والفئات والأبعاد." },
      'ASME BPVC Sec. VIII': { name: 'ASME BPVC Sec. VIII', description: 'كود ASME للغلايات وأوعية الضغط، القسم الثامن يوفر قواعد بناء أوعية الضغط.' },
      'SMACNA': { name: 'SMACNA', description: 'الجمعية الوطنية لمقاولي الصفائح المعدنية وتكييف الهواء. تنشر معايير لتصنيع الصفائح المعدنية.' },
      'ASME B106.1M': { name: 'ASME B106.1M', description: 'تصميم أعمدة النقل. معيار يوفر إرشادات لتصميم أعمدة النقل.' },
      'SAE J429': { name: 'SAE J429', description: "المتطلبات الميكانيكية والمادية للمثبتات الميكانيكية." },
      'ISO 898-1': { name: 'ISO 898-1', description: "الخصائص الميكانيكية للمثبتات المصنوعة من الفولاذ الكربوني وسبائك الفولاذ — الجزء 1: البراغي والمسامير والترابيس." },
      'ISO 7902': { name: 'ISO 7902', description: "محامل الانزلاق الهيدروديناميكية في ظروف التشغيل المستقرة — محامل أسطوانية دائرية." },
    },
    calculators: {
        journalBearingSommerfeld: {
            title: 'محمل انزلاقي (رقم سومرفيلد)',
            description: 'احسب رقم سومرفيلد اللابعدي لتوصيف أداء المحامل الانزلاقية.',
            inputs: { viscosity: 'اللزوجة الديناميكية (μ)', speed: 'سرعة الدوران (N)', radius: 'نصف قطر العمود (r)', length: 'طول المحمل (L)', clearance: 'الخلوص الشعاعي (c)', load: 'الحمل الشعاعي (W)' },
            outputs: { pressure: 'ضغط المحمل (P)', sommerfeld: 'رقم سومرفيلد (S)' },
            notes: 'يشير رقم سومرفيلد المنخفض إلى محمل ذي حمولة أثقل. N في الصيغة هي بالدورات في الثانية. الآلة الحاسبة تتعامل مع التحويل من دورة في الدقيقة.'
        },
        pressTonnagePunching: {
            title: 'حمولة الكبس للثقب',
            description: 'احسب القوة المطلوبة لثقب فتحة في صفيحة من مادة ما.',
            inputs: { perimeter: 'محيط أداة الثقب', thickness: 'سمك المادة', shearStrength: 'مقاومة القص للمادة' },
            outputs: { punchingForce: 'قوة الثقب المطلوبة' },
            notes: 'يحسب القوة المطلوبة لقص المادة. لا يشمل القوة المطلوبة لنزع المادة من أداة الثقب. تأكد من أن مقاومة القص مناسبة للمادة.'
        },
        materialRemovalRate: {
            title: 'معدل إزالة المواد (MRR)',
            description: 'احسب حجم المادة المزالة لكل وحدة زمنية في عملية التشغيل (التفريز).',
            inputs: { cuttingWidth: 'عمق القطع الشعاعي (العرض)', cuttingDepth: 'عمق القطع المحوري', feedRate: 'معدل التغذية' },
            outputs: { mrr: 'معدل إزالة المواد (MRR)' },
            notes: 'لعمليات التفريز. غالبًا ما يتم التعبير عن النتيجة بالسنتيمتر المكعب أو البوصة المكعبة في الدقيقة.'
        },
        asmeShaftDesign: {
            title: 'تصميم الأعمدة (ASME)',
            description: 'احسب قطر العمود المطلوب بناءً على كود ASME، مع مراعاة عزم الانحناء والالتواء المجمع مع عوامل الكلال.',
            inputs: { bendingMoment: 'عزم الانحناء (M)', torque: 'عزم الالتواء (T)', ultimateStrength: 'مقاومة الشد القصوى (Sut)', yieldStrength: 'مقاومة الخضوع (Sy)', shockFactor: 'عامل الصدمة/الكلال للانحناء (Km)', fatigueFactor: 'عامل الصدمة/الكلال للالتواء (Kt)' },
            outputs: { shaftDiameter: 'قطر العمود المطلوب (d)' },
            notes: 'يحسب القطر باستخدام معادلة ASME. Km و Kt هما عاملان مجمعان للصدمة والكلال. يُؤخذ إجهاد القص المسموح به (τ_allow) على أنه القيمة الأصغر بين 0.18*Sut أو 0.3*Sy.'
        },
        vBeltLength: {
            title: 'طول السير وزاوية الالتفاف',
            description: 'احسب طول السير المطلوب وزاوية الالتفاف على كل بكرة لنظام سير مفتوح.',
            inputs: { largeDiameter: 'قطر البكرة الكبيرة (D)', smallDiameter: 'قطر البكرة الصغيرة (d)', centerDistance: 'المسافة بين المركزين (C)' },
            outputs: { beltLength: 'طول السير (L)', wrapAngleSmall: 'زاوية الالتفاف على البكرة الصغيرة (θs)', wrapAngleLarge: 'زاوية الالتفاف على البكرة الكبيرة (θl)' },
            notes: 'يحسب الطول الدقيق للسير لنظام مفتوح ببكرتين. زاوية الالتفاف مهمة للاحتكاك ونقل الطاقة.',
        },
        sheetMetalBendAllowance: {
            title: 'سماحية ثني الصفائح المعدنية',
            description: 'احسب سماحية الثني وخصم الثني لعمليات ثني الصفائح المعدنية.',
            inputs: { bendAngle: 'زاوية الثني (A)', thickness: 'سمك المادة (T)', radius: 'نصف قطر الثني الداخلي (R)', kFactor: 'معامل K' },
            outputs: { bendAllowance: 'سماحية الثني (BA)', bendDeduction: 'خصم الثني (BD)' },
            notes: 'يتراوح معامل K عادة من 0.33 (للمواد اللينة) إلى 0.5 (للمواد الصلبة). 0.446 هي قيمة افتراضية شائعة.',
        },
        pressureVesselStress: {
            title: 'إجهاد أوعية الضغط (جدار رقيق)',
            description: 'احسب الإجهاد الحلقي والمحوري (الطولي) في وعاء ضغط أسطواني رقيق الجدار.',
            inputs: { pressure: 'الضغط الداخلي (P)', radius: 'نصف القطر الداخلي (r)', thickness: 'سمك الجدار (t)' },
            outputs: { hoopStress: 'الإجهاد الحلقي (σ_h)', axialStress: 'الإجهاد المحوري (σ_a)' },
            notes: 'هذا الحساب صالح للأوعية رقيقة الجدار حيث تكون نسبة نصف القطر إلى السمك (r/t) أكبر من 10.'
        },
        gearBendingStressLewis: {
            title: 'إجهاد انحناء التروس (صيغة لويس)',
            description: 'قدّر إجهاد الانحناء عند جذر سن الترس باستخدام صيغة لويس.',
            inputs: { tangentialLoad: 'الحمل المماسي (Wt)', faceWidth: 'عرض الوجه (F)', module: 'المودول المتري (m)', lewisFactor: 'عامل لويس للشكل (Y)' },
            outputs: { bendingStress: 'إجهاد الانحناء (σ_b)' },
            notes: "طريقة تاريخية ومبسطة لتحليل الإجهاد. يمكن العثور على عامل لويس للشكل (Y) في جداول مرجعية بناءً على عدد الأسنان وزاوية الضغط. لا يأخذ في الاعتبار تركيز الإجهاد."
        },
        pressFitStresses: {
            title: "إجهادات التوافق بالضغط",
            description: "احسب ضغط التلامس والإجهادات الناتجة عن توافق تداخلي بين محور وقبّة.",
            inputs: { shaftOuterDia: "القطر الخارجي للمحور (d_s)", hubInnerDia: 'القطر الداخلي للقبّة (d_h)', hubOuterDia: 'القطر الخارجي للقبّة (D_h)', shaftModulus: "معامل يونغ للمحور (E_s)", hubModulus: "معامل يونغ للقبّة (E_h)", shaftPoisson: "نسبة بواسون للمحور (ν_s)", hubPoisson: "نسبة بواسون للقبّة (ν_h)" },
            outputs: { contactPressure: 'ضغط التلامس (P)', hubTangentialStress: 'الإجهاد المماسي للقبّة (σ_t,h)', shaftTangentialStress: 'الإجهاد المماسي للمحور (σ_t,s)' },
            notes: "يحسب الإجهادات بناءً على التداخل القطري (δ = d_s - d_h). يكون الإجهاد المماسي أقصى قيمة عند السطح الداخلي."
        },
        helicalSpringDesign: {
            title: "تصميم النابض الحلزوني",
            description: "احسب معلمات التصميم الرئيسية لنابض ضغط حلزوني.",
            inputs: { outerDiameter: 'القطر الخارجي (OD)', wireDiameter: 'قطر السلك (d)', shearModulus: 'معامل القص (G)', axialForce: 'القوة المحورية (F)', activeCoils: 'عدد الحلقات النشطة (Na)' },
            outputs: { springIndex: 'معامل النابض (C)', wahlFactor: 'معامل وال (K)', shearStress: 'إجهاد القص (τ)', deflection: 'الانحراف (δ)' },
            notes: "يحسب معامل وال لتصحيح الإجهاد (K) لتأثير الانحناء. معامل القص الشائع للصلب حوالي 80 جيجا باسكال."
        },
        heatExchangerLMTD: {
            title: "المبادل الحراري (LMTD)",
            description: "احسب فرق درجات الحرارة المتوسط اللوغاريتمي لمبادل حراري.",
            inputs: { thIn: 'حرارة دخول المائع الساخن (Th,in)', thOut: 'حرارة خروج المائع الساخن (Th,out)', tcIn: 'حرارة دخول المائع البارد (Tc,in)', tcOut: 'حرارة خروج المائع البارد (Tc,out)', flowType: 'نوع الجريان' },
            outputs: { deltaT1: 'فرق الحرارة عند الطرف 1 (ΔT₁)', deltaT2: 'فرق الحرارة عند الطرف 2 (ΔT₂)', lmtd: 'LMTD' },
            notes: "فرق درجات الحرارة المتوسط اللوغاريتمي هو معلمة رئيسية لتصميم المبادلات الحرارية. تأكد من أن درجات الحرارة ممكنة فيزيائيًا (على سبيل المثال، Th,in > Th,out).",
            options: { counter: 'الجريان المعاكس', parallel: 'الجريان المتوازي' }
        },
        weldStrengthFillet: {
            title: "مقاومة اللحام (الزاوي)",
            description: "احسب أقصى حمل مسموح به للحام زاوي في القص بناءً على حجمه وطوله.",
            inputs: { weldSize: "حجم ساق اللحام (a)", weldLength: 'الطول الكلي للحام (L)', allowableStress: 'إجهاد القص المسموح به (τ_allow)' },
            outputs: { throat: 'سمك عنق اللحام (t_eff)', area: 'مساحة اللحام (A_w)', maxForce: 'أقصى قوة مسموح بها (F_max)' },
            notes: "هذا الحساب مخصص للحام زاوي معرض للقص. يبلغ سمك العنق الفعال 0.707 ضعف حجم الساق للحام زاوي قياسي بزاوية 45 درجة."
        },
        orificePlateFlowRate: {
            title: "معدل التدفق بفتحة القياس",
            description: "احسب معدل التدفق الحجمي لمائع باستخدام فتحة قياس.",
            inputs: { orificeDiameter: "قطر الفتحة (d)", pipeDiameter: 'القطر الداخلي للأنبوب (D)', pressureDrop: 'انخفاض الضغط (ΔP)', density: 'كثافة المائع (ρ)', dischargeCoeff: 'معامل التصريف (Cd)' },
            outputs: { betaRatio: 'نسبة بيتا (β)', flowRate: 'معدل التدفق (Q)' },
            notes: "يعتمد معامل التصريف (Cd) على الشكل الهندسي ورقم رينولدز. القيمة النموذجية للفتحات ذات الحواف الحادة هي حوالي 0.61."
        },
        thermalExpansion: {
            title: 'التمدد الحراري الخطي',
            description: 'احسب التغير في طول المادة بسبب التغير في درجة الحرارة.',
            inputs: { alpha: 'معامل التمدد الحراري (α)', length: 'الطول الأصلي (L₀)', deltaT: 'التغير في الحرارة (ΔT)' },
            outputs: { deltaL: 'التغير في الطول (ΔL)' },
            notes: "غالبًا ما يُعطى المعامل α بوحدة ميكرومتر/(م·°م) أو 10⁻⁶/°م. أدخل الجزء الرقمي فقط (مثال: 12 للصلب)."
        },
        densityCalculator: {
            title: 'الكثافة، الكتلة والحجم',
            description: 'احسب الكثافة أو الكتلة أو الحجم. اترك حقلاً واحداً فارغاً لحسابه.',
            inputs: { mass: 'الكتلة (m)', volume: 'الحجم (V)', density: 'الكثافة (ρ)' },
            outputs: { result: 'القيمة المحسوبة' },
            notes: 'أدخل قيمتين بالضبط لحساب الثالثة. ستطابق وحدة النتيجة وحدة الحقل الفارغ.'
        },
        axialStressStrain: {
            title: 'الإجهاد والانفعال المحوري',
            description: 'احسب الإجهاد والانفعال المحوري في عضو محمل محورياً.',
            inputs: { force: 'القوة المحورية (F)', area: 'مساحة المقطع (A)', modulus: 'معامل يونغ (E)' },
            outputs: { stress: 'الإجهاد المحوري (σ)', strain: 'الانفعال المحوري (ε)' },
            notes: "تأكد من بقاء المادة ضمن حد المرونة. 1 جيجا باسكال = 1000 ميجا باسكال."
        },
        mohrsCircle: {
            title: "دائرة مور (إجهاد ثنائي الأبعاد)",
            description: "احسب الإجهادات الرئيسية، وأقصى إجهاد قص، والاتجاه من حالة إجهاد ثنائية الأبعاد.",
            inputs: { sigmaX: 'الإجهاد العمودي σx', sigmaY: 'الإجهاد العمودي σy', tauXY: 'إجهاد القص τxy' },
            outputs: { sigma1: 'الإجهاد الرئيسي σ₁', sigma2: 'الإجهاد الرئيسي σ₂', tauMax: 'أقصى إجهاد قص τ_max', angle: 'الزاوية الرئيسية θp' },
            notes: "الزاوية θp هي الدوران عكس اتجاه عقارب الساعة من المحور x إلى المستوى الرئيسي."
        },
        thickWalledCylinderStresses: {
            title: "الإجهادات في الأسطوانات ذات الجدران السميكة",
            description: "احسب الإجهادات القطرية والمماسية في أسطوانة ذات جدار سميك تحت ضغط داخلي وخارجي (معادلات لامي).",
            inputs: { innerRadius: 'نصف القطر الداخلي (a)', outerRadius: 'نصف القطر الخارجي (b)', internalPressure: 'الضغط الداخلي (Pi)', externalPressure: 'الضغط الخارجي (Po)', radiusOfInterest: 'نصف قطر الاهتمام (r)' },
            outputs: { hoopStress: 'الإجهاد المماسي (σ_θ)', radialStress: 'الإجهاد القطري (σ_r)' },
            notes: "يجب أن يكون نصف قطر الاهتمام 'r' بين نصف القطر الداخلي والخارجي. يفترض مادة متجانسة ومتناحية ومرنة."
        },
        boltShearStress: {
            title: 'إجهاد القص في البرغي/الدبوس',
            description: 'احسب إجهاد القص في برغي أو دبوس تحت حمل قص.',
            inputs: { force: 'قوة القص (F)', diameter: 'قطر البرغي/الدبوس (d)', shearPlanes: 'عدد مستويات القص' },
            outputs: { shearStress: 'إجهاد القص (τ)' },
            notes: 'عدد مستويات القص هو 1 للقص المفرد، و2 للقص المزدوج.'
        },
        columnBucklingAISC: {
            title: 'انبعاج الأعمدة (AISC)',
            description: 'احسب إجهاد الضغط المسموح به لعمود فولاذي وفقًا لمعايير AISC.',
            inputs: { yieldStrength: 'مقاومة الخضوع (Fy)', modulus: 'معامل يونغ (E)', effectiveLength: 'الطول الفعال (KL)', radiusOfGyration: 'نصف قطر الدوران (r)' },
            outputs: { slendernessRatio: 'نسبة النحافة (KL/r)', columnConstant: 'ثابت العمود (Cc)', allowableStress: 'الإجهاد المسموح به (σ_allow)' },
            notes: 'يحسب الإجهاد المسموح به بناءً على صيغ AISC للأعمدة الطويلة والقصيرة/المتوسطة.'
        }
    },
    tables: {
        boltGrades: {
            title: 'درجات البراغي ومقاومتها (SAE & ISO)',
            headers: ['الدرجة/الفئة', 'النظام', 'مقاومة الإثبات (MPa)', 'مقاومة الخضوع (MPa)', 'مقاومة الشد (MPa)']
        },
        frictionCoefficients: {
            title: 'معاملات الاحتكاك',
            headers: ['المادة 1', 'المادة 2', 'الاحتكاك الساكن (μs)', 'الاحتكاك الحركي (μk)']
        },
        densityOfMaterials: {
            title: 'كثافة المواد الشائعة',
            headers: ['المادة', 'الكثافة (kg/m³)', 'الكثافة (lb/ft³)']
        },
        stressConcentrationFactors: {
            title: 'عوامل تركيز الإجهاد (Kt)',
            headers: ['الشكل الهندسي', 'نوع الإجهاد', 'Kt (نطاق تقريبي)'],
            rows: {
                0: 'عمود دائري مع شطفة',
                1: 'عمود دائري مع شطفة',
                2: 'عمود دائري مع ثقب عرضي',
                3: 'شريط مسطح مع شطفة',
                4: 'شريط مسطح مع ثقب مركزي',
            }
        },
        thermalExpansionCoefficients: {
            title: 'معاملات التمدد الحراري',
            headers: ['المادة', 'المعامل (α) [μm/(m·°C)]', 'المعامل (α) [μin/(in·°F)]'],
        },
        vBeltCrossSections: {
            title: 'المقاطع العرضية القياسية للسير V',
            headers: ['المقطع', 'العرض العلوي (مم)', 'العرض العلوي (بوصة)', 'الارتفاع (مم)', 'الارتفاع (بوصة)'],
        },
        lewisFormFactor: {
            title: 'عامل لويس للشكل (Y) للتروس',
            headers: ['عدد الأسنان', 'Y (20° عمق كامل)', 'Y (14.5° عمق كامل)'],
        },
        thermalConductivity: {
            title: 'الموصلية الحرارية للمواد',
            headers: ['المادة', 'الموصلية (k) [W/m·K]'],
        },
        unifiedScrewThreads: {
          title: 'اللوالب الموحدة (UNC/UNF)',
          headers: ['الحجم', 'سن لكل بوصة', 'القطر الأكبر (بوصة)', 'القطر الأصغر (بوصة)'],
        },
        springMaterials: {
          title: 'مواد النوابض الشائعة',
          headers: ['المادة', 'معامل القص (G, GPa)', 'الاستخدام النموذجي'],
          rows: {
            0: 'نوابض عالية الإجهاد وطويلة العمر',
            1: 'أغراض عامة، اقتصادية',
            2: 'تطبيقات ذات إجهاد منخفض، حمولة ثابتة',
            3: 'مقاومة للتآكل، درجات حرارة مرتفعة',
            4: 'موصلية جيدة، إجهاد منخفض',
          }
        },
        commonMaterials: {
            title: 'خصائص المعادن الشائعة',
            headers: ["المادة", "معامل يونغ (GPa)", "مقاومة الخضوع (MPa)", "الكثافة (kg/m³)"],
        },
        momentOfInertia: {
            title: 'عزم القصور الذاتي للأشكال الشائعة',
            headers: ["الشكل", "المعادلة (I)", "الوصف"],
        },
        iBeamDimensions: {
            title: "أبعاد العوارض I الشائعة (شكل W)",
            headers: ['التسمية', 'المساحة (مم²)', 'العمق (مم)', 'سمك الجذع (مم)', 'عرض الشفة (مم)', 'سمك الشفة (مم)', 'I_x (10⁶ مم⁴)'],
        },
        flangeDimensions: {
            title: 'أبعاد الشفاه (فلنجات) ASME فئة 150',
            headers: ['NPS', 'القطر الخارجي (مم)', 'قطر دائرة البراغي (مم)', 'عدد البراغي', 'حجم البرغي'],
        },
        isoFitsAndTolerances: {
            title: "التوافقات والتفاوتات ISO (أساس الثقب H7)",
            headers: ['تفاوت العمود', 'نوع التوافق', 'الوصف'],
            rows: {
                0: "ينزلق بسهولة، لتغيرات درجات الحرارة الكبيرة.",
                1: "توافق انزلاقي قياسي، خلوص ضئيل.",
                2: "للتمركز الدقيق، يتطلب ضغطًا خفيفًا للتركيب.",
                3: "تركيب دائم، يتطلب قوة كبيرة أو حرارة."
            }
        },
        structuralSteelProperties: {
            title: "خصائص الفولاذ الإنشائي",
            headers: ['النوع', 'معامل يونغ (E, GPa)', 'مقاومة الخضوع (Fy, MPa)', 'المقاومة القصوى (Fu, MPa)'],
        },
        parallelKeyDimensions: {
          title: "أبعاد الخوابير المتوازية",
          headers: ['قطر العمود الاسمي فوق (مم)', 'إلى (مم)', 'عرض الخابور (مم)', 'ارتفاع الخابور (مم)'],
        },
        cChannelDimensions: {
          title: "أبعاد المقاطع C (AISC)",
          headers: ['التسمية', 'المساحة (مم²)', 'العمق (مم)', 'سمك الجذع (مم)', 'عرض الشفة (مم)', 'I_x (10⁶ مم⁴)'],
        },
        hardnessConversion: {
          title: "تحويل الصلادة",
          headers: ['برينل (HBW)', 'روكويل C (HRC)', 'روكويل B (HRB)', 'فيكرز (HV)'],
        },
        pipeSchedules: { title: "جداول الأنابيب الشائعة" },
        isoMetricScrews: { title: "خطوات اللولب المتري ISO" },
        surfaceRoughness: { title: "رموز خشونة السطح (Ra)" }
    }
  }
};