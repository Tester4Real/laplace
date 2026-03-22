const tabs = Array.from(document.querySelectorAll('.tab'));
const R = String.raw;

const MATH_RENDER_OPTIONS = {
  delimiters: [
    { left: '\\[', right: '\\]', display: true },
    { left: '\\(', right: '\\)', display: false },
  ],
  throwOnError: false,
  strict: false,
};

const EXAMPLE_DOUBLE_TAP_DELAY = 350;

const steps = (...items) => items;
const ex = (title, statement, result, method = null) => ({
  title,
  statement,
  result,
  method,
});

const EMPHASIS_PATTERNS = [
  /\bCI non nulles\b/gi,
  /\bCI nulles\b/gi,
  /\bconditions initiales\b/gi,
  /\bvaleur initiale\b/gi,
  /\bvaleur finale\b/gi,
  /\bdivision euclidienne\b/gi,
  /\bélements simples\b/gi,
  /\béléments simples\b/gi,
  /\bthéorème de décalage\b/gi,
  /\bdécalage temporel\b/gi,
  /\bretard pur\b/gi,
  /\brétroaction négative\b/gi,
  /\brétroaction positive\b/gi,
  /\brétroaction\b/gi,
  /\bsuperposition\b/gi,
  /\bréponse indicielle\b/gi,
  /\bréponse impulsionnelle\b/gi,
  /\bsystème stable\b/gi,
  /\bsystème instable\b/gi,
  /\bstabilité\b/gi,
  /\bnormalisation\b/gi,
  /\bpôle simple\b/gi,
  /\bpôle double\b/gi,
  /\bpôles simples\b/gi,
  /\bpôles complexes conjugués\b/gi,
  /\bpôles complexes\b/gi,
  /\bcover-up\b/gi,
  /\bdénominateur\b/gi,
  /\bnumérateur\b/gi,
  /\b(Repérer|Appliquer|Identifier|Lire|Isoler|Décomposer|Inverser|Factoriser|Compléter|Réécrire|Séparer|Multiplier|Transformer|Utiliser|Vérifier|Additionner|Assembler|Regrouper|Comparer|Observer|Normaliser|Conclure|Passer|Traiter|Introduire|Reconnaître)\b/g,
];

const METHODS = {
  tableDirect: steps(
    R`Repérer la ligne de la table qui correspond exactement à la forme du signal.`,
    R`Appliquer la formule de transformée directe sans refaire le calcul intégral.`,
    R`Contrôler le décalage éventuel en \(p+a\) et le numérateur si un \(\sin\) ou un \(\cos\) apparaît.`
  ),
  property: steps(
    R`Identifier la propriété dominante : linéarité, dérivation, intégration, décalage en \(p\), multiplication par \(t\) ou convolution.`,
    R`Calculer d'abord la transformée du bloc de base \(f(t)\).`,
    R`Appliquer ensuite la propriété choisie et simplifier le résultat final.`
  ),
  inverseRead: steps(
    R`Repérer la structure du dénominateur : \(p+a\), \((p+a)^2\) ou \((p+\alpha)^2+\omega^2\).`,
    R`Lire le bon numérateur : \(1\), \(p+\alpha\) ou \(\omega\).`,
    R`Écrire directement la forme temporelle correspondante avec amortissement éventuel.`
  ),
  delay: steps(
    R`Vérifier que la forme est bien \(f(t-a)U(t-a)\) ou bien qu'un facteur \(e^{-ap}\) est isolé.`,
    R`Traiter d'abord le bloc de base sans retard.`,
    R`Introduire le retard seulement à la fin via \(e^{-ap}\) ou \(U(t-a)\).`
  ),
  piecewise: steps(
    R`Repérer les ruptures : saut de valeur, rupture de pente, apparition ou disparition du signal.`,
    R`Écrire le signal comme somme de termes en \(U(t-a)\) et \((t-a)U(t-a)\).`,
    R`Transformer chaque terme séparément puis additionner.`
  ),
  decompose: steps(
    R`Identifier chaque terme déjà décomposé ou mettre la fraction sous forme décomposée.`,
    R`Inverser terme à terme en utilisant les formes standard.`,
    R`Additionner les contributions dans le domaine temporel.`
  ),
  coverUp: steps(
    R`Factoriser complètement le dénominateur pour repérer les pôles.`,
    R`Lire les coefficients par cover-up pour les pôles simples, puis compléter si nécessaire.`,
    R`Inverser chaque terme obtenu avec la table usuelle.`
  ),
  completeSquare: steps(
    R`Regrouper \(p^2+bp+c\) sous la forme \(\left(p+\frac{b}{2}\right)^2+\omega^2\).`,
    R`Lire ensuite \(\alpha=\frac{b}{2}\) et \(\omega\).`,
    R`Conclure sur la forme temporelle et sur la stabilité si \(\alpha<0\).`
  ),
  edo: steps(
    R`Appliquer \(\mathcal{L}\{\cdot\}\) à l'EDO en gardant les conditions initiales.`,
    R`Regrouper tous les termes en \(Y(p)\) puis isoler \(Y(p)\).`,
    R`Décomposer si nécessaire puis revenir dans le temps avec l'onglet Inverse.`
  ),
  systems: steps(
    R`Identifier l'entrée et écrire \(E(p)\).`,
    R`Utiliser la relation \(Y(p)=H(p)E(p)\).`,
    R`Simplifier puis lire la réponse ou la grandeur demandée.`
  ),
  limits: steps(
    R`Vérifier si la limite demandée est initiale ou finale.`,
    R`Pour une valeur finale, vérifier d'abord que le système est stable.`,
    R`Appliquer ensuite la bonne formule limite et conclure proprement.`
  ),
  schema: steps(
    R`Identifier la structure : série, parallèle, rétroaction ou déplacement de nœud.`,
    R`Appliquer la formule adaptée au bon endroit du schéma.`,
    R`Simplifier l'expression obtenue avant de passer à l'étape suivante.`
  ),
  poles: steps(
    R`Repérer le type de pôles : réel simple, double, complexes conjugués ou pôle à droite.`,
    R`Associer ce type de pôles à la famille temporelle correspondante.`,
    R`Conclure ensuite sur la stabilité et le comportement attendu.`
  ),
};

const EXAMPLE_LIBRARY = {
  'standard-pairs': {
    title: `Transformées usuelles — un exemple par formule`,
    defaultMethod: METHODS.tableDirect,
    examples: [
      ex(
        `Impulsion de Dirac`,
        R`Déterminer \(\mathcal{L}\{\delta(t)\}\).`,
        R`\[F(p)=1\]`
      ),
      ex(
        `Échelon unité`,
        R`Déterminer \(\mathcal{L}\{U(t)\}\).`,
        R`\[F(p)=\frac{1}{p}\]`
      ),
      ex(
        `Rampe simple`,
        R`Déterminer \(\mathcal{L}\{t\,U(t)\}\).`,
        R`\[F(p)=\frac{1}{p^2}\]`
      ),
      ex(
        R`Puissance \(t^n\)`,
        R`Déterminer \(\mathcal{L}\{t^3 U(t)\}\).`,
        R`\[F(p)=\frac{3!}{p^4}=\frac{6}{p^4}\]`
      ),
      ex(
        `Exponentielle amortie`,
        R`Déterminer \(\mathcal{L}\{e^{-2t}U(t)\}\).`,
        R`\[F(p)=\frac{1}{p+2}\]`
      ),
      ex(
        R`Produit \(t\,e^{-at}\)`,
        R`Déterminer \(\mathcal{L}\{t\,e^{-3t}U(t)\}\).`,
        R`\[F(p)=\frac{1}{(p+3)^2}\]`
      ),
      ex(
        R`Produit \(t^2 e^{-at}\)`,
        R`Déterminer \(\mathcal{L}\{t^2 e^{-t}U(t)\}\).`,
        R`\[F(p)=\frac{2}{(p+1)^3}\]`
      ),
      ex(
        `Sinus pur`,
        R`Déterminer \(\mathcal{L}\{\sin(4t)\,U(t)\}\).`,
        R`\[F(p)=\frac{4}{p^2+16}\]`
      ),
      ex(
        `Cosinus pur`,
        R`Déterminer \(\mathcal{L}\{\cos(5t)\,U(t)\}\).`,
        R`\[F(p)=\frac{p}{p^2+25}\]`
      ),
      ex(
        `Sinus amorti`,
        R`Déterminer \(\mathcal{L}\{e^{-2t}\sin(3t)\,U(t)\}\).`,
        R`\[F(p)=\frac{3}{(p+2)^2+9}\]`
      ),
      ex(
        `Cosinus amorti`,
        R`Déterminer \(\mathcal{L}\{e^{-t}\cos(2t)\,U(t)\}\).`,
        R`\[F(p)=\frac{p+1}{(p+1)^2+4}\]`
      ),
      ex(
        R`Produit \(t\sin(\omega t)\)`,
        R`Déterminer \(\mathcal{L}\{t\sin(2t)\,U(t)\}\).`,
        R`\[F(p)=\frac{4p}{(p^2+4)^2}\]`
      ),
      ex(
        R`Produit \(t\cos(\omega t)\)`,
        R`Déterminer \(\mathcal{L}\{t\cos(3t)\,U(t)\}\).`,
        R`\[F(p)=\frac{p^2-9}{(p^2+9)^2}\]`
      ),
    ],
  },
  'calculation-properties': {
    title: `Propriétés de calcul rapide — un exemple par propriété`,
    defaultMethod: METHODS.property,
    examples: [
      ex(
        `Linéarité`,
        R`Calculer \(\mathcal{L}\{2U(t)+3e^{-t}U(t)\}\).`,
        R`\[F(p)=\frac{2}{p}+\frac{3}{p+1}\]`
      ),
      ex(
        `Dérivation d'ordre 1`,
        R`Retrouver \(\mathcal{L}\{\cos t\}\) en posant \(f(t)=\sin t\), avec \(f(0)=0\).`,
        R`Comme \(F(p)=\mathcal{L}\{\sin t\}=\dfrac{1}{p^2+1}\), on obtient \[\mathcal{L}\{\cos t\}=pF(p)=\frac{p}{p^2+1}\]`
      ),
      ex(
        `Dérivation d'ordre 2`,
        R`Retrouver \(\mathcal{L}\{4\cos(2t)\}\) en posant \(f(t)=1-\cos(2t)\), avec \(f(0)=0\) et \(f'(0)=0\).`,
        R`Comme \(F(p)=\mathcal{L}\{1-\cos(2t)\}=\dfrac{4}{p(p^2+4)}\), on obtient \[\mathcal{L}\{f''(t)\}=p^2F(p)=\frac{4p}{p^2+4}\]`
      ),
      ex(
        `Intégration`,
        R`Calculer \(\mathcal{L}\left\{\int_0^t \sin(s)\,ds\right\}\).`,
        R`\[\mathcal{L}\left\{\int_0^t \sin(s)\,ds\right\}=\frac{1}{p}\cdot\frac{1}{p^2+1}=\frac{1}{p(p^2+1)}\]`
      ),
      ex(
        R`Décalage en \(p\)`,
        R`Calculer \(\mathcal{L}\{e^{-3t}\,t\,U(t)\}\).`,
        R`\[F(p)=\frac{1}{(p+3)^2}\]`
      ),
      ex(
        R`Multiplication par \(t\)`,
        R`Calculer \(\mathcal{L}\{t\,e^{-2t}U(t)\}\) en utilisant \(\mathcal{L}\{t f(t)\}=-F'(p)\).`,
        R`Avec \(F(p)=\dfrac{1}{p+2}\), on obtient \[\mathcal{L}\{t\,e^{-2t}\}=-F'(p)=\frac{1}{(p+2)^2}\]`
      ),
      ex(
        `Convolution`,
        R`Calculer \(\mathcal{L}\{(U*e^{-t}U)(t)\}\).`,
        R`\[\mathcal{L}\{U*e^{-t}U\}=\frac{1}{p}\cdot\frac{1}{p+1}=\frac{1}{p(p+1)}\]`
      ),
    ],
  },
  'expo-sin-cos': {
    title: `Formes expo / sin / cos — exemples ciblés`,
    defaultMethod: METHODS.tableDirect,
    examples: [
      ex(
        `Exponentielle pure`,
        R`Déterminer \(\mathcal{L}\{e^{-4t}U(t)\}\).`,
        R`\[F(p)=\frac{1}{p+4}\]`
      ),
      ex(
        `Sinus`,
        R`Déterminer \(\mathcal{L}\{\sin(3t)U(t)\}\).`,
        R`\[F(p)=\frac{3}{p^2+9}\]`
      ),
      ex(
        `Cosinus`,
        R`Déterminer \(\mathcal{L}\{\cos(3t)U(t)\}\).`,
        R`\[F(p)=\frac{p}{p^2+9}\]`
      ),
      ex(
        `Sinus amorti`,
        R`Déterminer \(\mathcal{L}\{e^{-t}\sin(2t)U(t)\}\).`,
        R`\[F(p)=\frac{2}{(p+1)^2+4}\]`
      ),
      ex(
        `Cosinus amorti`,
        R`Déterminer \(\mathcal{L}\{e^{-2t}\cos(5t)U(t)\}\).`,
        R`\[F(p)=\frac{p+2}{(p+2)^2+25}\]`
      ),
    ],
  },
  'convolution-derivative': {
    title: R`Convolution et dérivation en \(p\)`,
    defaultMethod: METHODS.property,
    examples: [
      ex(
        `Convolution de deux échelons`,
        R`Calculer \((U*U)(t)\).`,
        R`En Laplace, \(\dfrac{1}{p}\cdot\dfrac{1}{p}=\dfrac{1}{p^2}\), donc \[(U*U)(t)=t\,U(t)\]`
      ),
      ex(
        R`Dérivation en \(p\)`,
        R`Calculer \(\mathcal{L}\{t\,e^{-2t}U(t)\}\).`,
        R`Avec \(F(p)=\dfrac{1}{p+2}\), on utilise \(-F'(p)\), d'où \[\mathcal{L}\{t\,e^{-2t}\}=\frac{1}{(p+2)^2}\]`
      ),
    ],
  },
  'trigo-identities': {
    title: `Identités trigonométriques utiles — un exemple par identité`,
    defaultMethod: METHODS.property,
    examples: [
      ex(
        `Carré du cosinus`,
        R`Calculer \(\mathcal{L}\{\cos^2 t\}\).`,
        R`Avec \(\cos^2 t=\dfrac{1+\cos(2t)}{2}\), on obtient \[\mathcal{L}\{\cos^2 t\}=\frac{1}{2p}+\frac{p}{2(p^2+4)}\]`
      ),
      ex(
        `Carré du sinus`,
        R`Calculer \(\mathcal{L}\{\sin^2 t\}\).`,
        R`Avec \(\sin^2 t=\dfrac{1-\cos(2t)}{2}\), on obtient \[\mathcal{L}\{\sin^2 t\}=\frac{1}{2p}-\frac{p}{2(p^2+4)}\]`
      ),
      ex(
        `Décalage de phase`,
        R`Calculer \(\mathcal{L}\left\{\sin\!\left(t-\frac{\pi}{4}\right)\right\}\).`,
        R`Avec \(\sin\!\left(t-\dfrac{\pi}{4}\right)=\dfrac{\sin t-\cos t}{\sqrt{2}}\), on obtient \[\mathcal{L}\left\{\sin\!\left(t-\frac{\pi}{4}\right)\right\}=\frac{1}{\sqrt{2}}\left(\frac{1}{p^2+1}-\frac{p}{p^2+1}\right)\]`
      ),
    ],
  },
  'decalage-theorem': {
    title: `Décalages et piège du théorème de décalage`,
    defaultMethod: METHODS.delay,
    examples: [
      ex(
        `Piège classique`,
        R`Déterminer \(\mathcal{L}\{t\,U(t-2)\}\).`,
        R`Comme \(t=(t-2)+2\), on écrit \[t\,U(t-2)=(t-2)U(t-2)+2U(t-2)\] donc \[F(p)=e^{-2p}\left(\frac{1}{p^2}+\frac{2}{p}\right)\]`
      ),
      ex(
        R`Forme \(f(t-a)U(t-a)\)`,
        R`Déterminer \(\mathcal{L}\{e^{-(t-2)}U(t-2)\}\).`,
        R`\[F(p)=e^{-2p}\cdot\frac{1}{p+1}\]`
      ),
      ex(
        `Échelon retardé`,
        R`Déterminer \(\mathcal{L}\{U(t-3)\}\).`,
        R`\[F(p)=\frac{e^{-3p}}{p}\]`
      ),
      ex(
        `Rampe retardée`,
        R`Déterminer \(\mathcal{L}\{(t-1)U(t-1)\}\).`,
        R`\[F(p)=\frac{e^{-p}}{p^2}\]`
      ),
      ex(
        `Impulsion retardée`,
        R`Déterminer \(\mathcal{L}\{\delta(t-2)\}\).`,
        R`\[F(p)=e^{-2p}\]`
      ),
      ex(
        `Créneau`,
        R`Déterminer \(\mathcal{L}\{U(t-1)-U(t-4)\}\).`,
        R`\[F(p)=\frac{e^{-p}-e^{-4p}}{p}\]`
      ),
    ],
  },
  'decalage-algorithm': {
    title: R`Algorithme pour \(\boldsymbol{f(t)U(t-a)}\)`,
    examples: [
      ex(
        `Réécriture simple`,
        R`Déterminer \(\mathcal{L}\{t\,U(t-1)\}\).`,
        R`\[F(p)=e^{-p}\left(\frac{1}{p^2}+\frac{1}{p}\right)\]`,
        steps(
          R`Réécrire \(t=(t-1)+1\).`,
          R`Séparer : \(t\,U(t-1)=(t-1)U(t-1)+U(t-1)\).`,
          R`Transformer terme à terme : \[\mathcal{L}\{(t-1)U(t-1)\}=\frac{e^{-p}}{p^2}\]\[\mathcal{L}\{U(t-1)\}=\frac{e^{-p}}{p}\]`,
          R`Additionner les deux contributions.`
        )
      ),
      ex(
        `Affine retardé`,
        R`Déterminer \(\mathcal{L}\{(2t+3)U(t-2)\}\).`,
        R`\[F(p)=e^{-2p}\left(\frac{2}{p^2}+\frac{7}{p}\right)\]`,
        steps(
          R`Réécrire \(2t+3=2(t-2)+7\).`,
          R`Mettre le signal sous la forme \([2(t-2)+7]U(t-2)\).`,
          R`Utiliser les briques : \[(t-2)U(t-2)\to \dfrac{e^{-2p}}{p^2}\]\[U(t-2)\to \dfrac{e^{-2p}}{p}\]`,
          R`Assembler les deux termes avec les bons coefficients.`
        )
      ),
      ex(
        `Polynôme retardé`,
        R`Déterminer \(\mathcal{L}\{(t^2+t)U(t-1)\}\).`,
        R`\[F(p)=e^{-p}\left(\frac{2}{p^3}+\frac{3}{p^2}+\frac{2}{p}\right)\]`,
        steps(
          R`Réécrire \(t=(t-1)+1\), puis développer : \(t^2+t=(t-1)^2+3(t-1)+2\).`,
          R`Multiplier chaque terme par \(U(t-1)\).`,
          R`Utiliser les briques : \[(t-1)^2U(t-1)\to \dfrac{2e^{-p}}{p^3}\]\[(t-1)U(t-1)\to \dfrac{e^{-p}}{p^2}\]\[U(t-1)\to \dfrac{e^{-p}}{p}\]`,
          R`Additionner les trois contributions.`
        )
      ),
    ],
  },
  'signal-piecewise': {
    title: `Signal par morceaux — démarches types`,
    defaultMethod: METHODS.piecewise,
    examples: [
      ex(
        `Créneau d'amplitude 2`,
        R`Pour \(f(t)=2\bigl(U(t-1)-U(t-3)\bigr)\), déterminer \(F(p)\).`,
        R`\[F(p)=\frac{2(e^{-p}-e^{-3p})}{p}\]`
      ),
      ex(
        R`Rampe qui démarre en \(t=2\)`,
        R`Pour \(f(t)=(t-2)U(t-2)\), déterminer \(F(p)\).`,
        R`\[F(p)=\frac{e^{-2p}}{p^2}\]`
      ),
      ex(
        `Rupture de pente`,
        R`Pour \(f(t)=tU(t)-(t-2)U(t-2)\), déterminer \(F(p)\).`,
        R`\[F(p)=\frac{1}{p^2}-\frac{e^{-2p}}{p^2}\]`
      ),
    ],
  },
  'double-decalage': {
    title: `Double décalage — expo + retard`,
    examples: [
      ex(
        `Cas du cours`,
        R`Déterminer \(\mathcal{L}\{e^{-2t}(t-2)^2U(t-2)\}\).`,
        R`\[F(p)=e^{-4}\,e^{-2p}\,\frac{2}{(p+2)^3}\]`,
        steps(
          R`Réécrire l'exponentielle : \(e^{-2t}=e^{-2(t-2)}e^{-4}\).`,
          R`Identifier le bloc de base : \(g(t)=e^{-2t}t^2\).`,
          R`Utiliser \[G(p)=\mathcal{L}\{g(t)\}=\frac{2}{(p+2)^3}\]`,
          R`Appliquer ensuite le retard de \(2\) : multiplier par \(e^{-2p}\), puis garder le facteur \(e^{-4}\).`
        )
      ),
      ex(
        `Cas affine`,
        R`Déterminer \(\mathcal{L}\{e^{-t}(t-3)U(t-3)\}\).`,
        R`\[F(p)=e^{-3}\,e^{-3p}\,\frac{1}{(p+1)^2}\]`,
        steps(
          R`Réécrire \(e^{-t}=e^{-(t-3)}e^{-3}\).`,
          R`Choisir le bloc de base \(g(t)=e^{-t}t\), donc \[G(p)=\frac{1}{(p+1)^2}\]`,
          R`Appliquer enfin le retard \(t\mapsto t-3\) via \(e^{-3p}\).`
        )
      ),
    ],
  },
  'inverse-standard': {
    title: `Lecture directe de l'inverse — un exemple par forme`,
    defaultMethod: METHODS.inverseRead,
    examples: [
      ex(
        `Exponentielle simple`,
        R`Lire directement \(\mathcal{L}^{-1}\left\{\dfrac{2}{p+3}\right\}\).`,
        R`\[f(t)=2e^{-3t}\]`
      ),
      ex(
        `Pôle double`,
        R`Lire directement \(\mathcal{L}^{-1}\left\{\dfrac{3}{(p+2)^2}\right\}\).`,
        R`\[f(t)=3t\,e^{-2t}\]`
      ),
      ex(
        `Sinus`,
        R`Lire directement \(\mathcal{L}^{-1}\left\{\dfrac{5}{p^2+25}\right\}\).`,
        R`\[f(t)=\sin(5t)\]`
      ),
      ex(
        `Cosinus`,
        R`Lire directement \(\mathcal{L}^{-1}\left\{\dfrac{p}{p^2+9}\right\}\).`,
        R`\[f(t)=\cos(3t)\]`
      ),
      ex(
        `Sinus amorti`,
        R`Lire directement \(\mathcal{L}^{-1}\left\{\dfrac{4}{(p+1)^2+16}\right\}\).`,
        R`\[f(t)=e^{-t}\sin(4t)\]`
      ),
      ex(
        `Cosinus amorti`,
        R`Lire directement \(\mathcal{L}^{-1}\left\{\dfrac{p+2}{(p+2)^2+1}\right\}\).`,
        R`\[f(t)=e^{-2t}\cos t\]`
      ),
    ],
  },
  'decompose-direct': {
    title: `Déjà décomposé = déjà gagné`,
    defaultMethod: METHODS.decompose,
    examples: [
      ex(
        `Somme de pôles simples`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{3}{p+1}+\dfrac{2}{p+4}\right\}\).`,
        R`\[f(t)=3e^{-t}+2e^{-4t}\]`
      ),
      ex(
        `Pôle simple + pôle double`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{1}{p}-\dfrac{2}{p+1}+\dfrac{3}{(p+1)^2}\right\}\).`,
        R`\[f(t)=1-2e^{-t}+3t\,e^{-t}\]`
      ),
      ex(
        `Forme cosinus + sinus amortis`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{2(p+1)}{(p+1)^2+4}+\dfrac{6}{(p+1)^2+4}\right\}\).`,
        R`\[f(t)=2e^{-t}\cos(2t)+3e^{-t}\sin(2t)\]`
      ),
    ],
  },
  'retard-pur': {
    title: `Retard pur — inversion en deux temps`,
    defaultMethod: METHODS.delay,
    examples: [
      ex(
        `Retard sur une exponentielle`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{e^{-2p}}{p+3}\right\}\).`,
        R`\[f(t)=e^{-3(t-2)}U(t-2)\]`
      ),
      ex(
        `Retard sur un sinus`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{2e^{-p}}{p^2+4}\right\}\).`,
        R`\[f(t)=\sin\!\bigl(2(t-1)\bigr)\,U(t-1)\]`
      ),
    ],
  },
  'inverse-algorithm': {
    title: `Algorithme — inverse de Laplace`,
    examples: [
      ex(
        `Décomposition en éléments simples`,
        R`Déterminer \(\mathcal{L}^{-1}\left\{\dfrac{2p+5}{p(p+2)}\right\}\).`,
        R`\[f(t)=\frac{5}{2}-\frac{1}{2}e^{-2t}\]`,
        steps(
          R`La fraction est propre et sans retard : on passe directement à la factorisation du dénominateur.`,
          R`Décomposer : \(\frac{2p+5}{p(p+2)}=\frac{A}{p}+\frac{B}{p+2}\).`,
          R`Identifier \(A=\dfrac{5}{2}\) et \(B=-\dfrac{1}{2}\).`,
          R`Inverser terme à terme avec les formes standard.`
        )
      ),
      ex(
        `Retard à traiter à la fin`,
        R`Déterminer \(\mathcal{L}^{-1}\left\{\dfrac{e^{-2p}}{(p+1)^2}\right\}\).`,
        R`\[f(t)=(t-2)e^{-(t-2)}U(t-2)\]`,
        steps(
          R`Isoler d'abord le facteur \(e^{-2p}\).`,
          R`Inverser le bloc sans retard : \[\mathcal{L}^{-1}\left\{\frac{1}{(p+1)^2}\right\}=t\,e^{-t}\]`,
          R`Décaler ensuite de \(2\) dans le temps et multiplier par \(U(t-2)\).`
        )
      ),
      ex(
        `Complétion du carré + normalisation`,
        R`Déterminer \(\mathcal{L}^{-1}\left\{\dfrac{3}{p^2+4p+13}\right\}\).`,
        R`\[f(t)=e^{-2t}\sin(3t)\]`,
        steps(
          R`Compléter le carré : \[p^2+4p+13=(p+2)^2+9\]`,
          R`Reconnaître que \(\omega=3\), donc le numérateur est déjà normalisé pour un sinus.`,
          R`Lire directement la forme amortie : \(e^{-2t}\sin(3t)\).`
        )
      ),
    ],
  },
  'cover-up-real': {
    title: `Cover-up — pôles réels`,
    defaultMethod: METHODS.coverUp,
    examples: [
      ex(
        `Deux pôles simples`,
        R`Décomposer puis inverser \(F(p)=\dfrac{1}{(p+1)(p+3)}\).`,
        R`\[F(p)=\frac{1}{2}\cdot\frac{1}{p+1}-\frac{1}{2}\cdot\frac{1}{p+3}\qquad\Rightarrow\qquad f(t)=\frac{1}{2}e^{-t}-\frac{1}{2}e^{-3t}\]`
      ),
      ex(
        `Numérateur affine`,
        R`Décomposer puis inverser \(F(p)=\dfrac{p+5}{(p+1)(p+2)}\).`,
        R`\[F(p)=\frac{4}{p+1}-\frac{3}{p+2}\qquad\Rightarrow\qquad f(t)=4e^{-t}-3e^{-2t}\]`
      ),
    ],
  },
  'normalization-sine': {
    title: `Normalisation du sinus`,
    defaultMethod: METHODS.completeSquare,
    examples: [
      ex(
        `Sinus amorti direct`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{3}{(p+1)^2+9}\right\}\).`,
        R`\[f(t)=e^{-t}\sin(3t)\]`
      ),
      ex(
        `Sinus avec coefficient`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{10}{(p+2)^2+25}\right\}\).`,
        R`\[f(t)=2e^{-2t}\sin(5t)\]`
      ),
    ],
  },
  'double-pole': {
    title: `Pôle double`,
    defaultMethod: METHODS.coverUp,
    examples: [
      ex(
        `Lecture immédiate`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{1}{(p+2)^2}\right\}\).`,
        R`\[f(t)=t\,e^{-2t}\]`
      ),
      ex(
        `Décomposition complète`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{1}{p(p+1)^2}\right\}\).`,
        R`\[F(p)=\frac{1}{p}-\frac{1}{p+1}-\frac{1}{(p+1)^2}\qquad\Rightarrow\qquad f(t)=1-e^{-t}-t\,e^{-t}\]`
      ),
    ],
  },
  'complex-poles': {
    title: R`Pôles complexes — identifier \(\alpha\) et \(\omega\)`,
    defaultMethod: METHODS.inverseRead,
    examples: [
      ex(
        `Cosinus amorti`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{p+1}{(p+1)^2+4}\right\}\).`,
        R`\[f(t)=e^{-t}\cos(2t)\]`
      ),
      ex(
        `Sinus amorti avec facteur`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{6}{(p+2)^2+9}\right\}\).`,
        R`\[f(t)=2e^{-2t}\sin(3t)\]`
      ),
    ],
  },
  'complete-square': {
    title: `Compléter le carré — un exemple par cas fréquent`,
    defaultMethod: METHODS.completeSquare,
    examples: [
      ex(
        R`Cas \(\alpha=2,\ \omega=\sqrt{2}\)`,
        R`Réécrire \(p^2+4p+6\) sous la forme \((p+\alpha)^2+\omega^2\).`,
        R`\[p^2+4p+6=(p+2)^2+2\qquad\Rightarrow\qquad \alpha=2,\ \omega=\sqrt{2}\]`
      ),
      ex(
        R`Cas \(\alpha=2,\ \omega=1\)`,
        R`Réécrire \(p^2+4p+5\) sous la forme \((p+\alpha)^2+\omega^2\).`,
        R`\[p^2+4p+5=(p+2)^2+1\qquad\Rightarrow\qquad \alpha=2,\ \omega=1\]`
      ),
      ex(
        R`Cas \(\alpha=3,\ \omega=2\)`,
        R`Réécrire \(p^2+6p+13\) sous la forme \((p+\alpha)^2+\omega^2\).`,
        R`\[p^2+6p+13=(p+3)^2+4\qquad\Rightarrow\qquad \alpha=3,\ \omega=2\]`
      ),
      ex(
        `Cas instable`,
        R`Réécrire \(p^2-2p+2\) sous la forme \((p+\alpha)^2+\omega^2\), puis conclure sur la stabilité.`,
        R`\[p^2-2p+2=(p-1)^2+1=(p+(-1))^2+1\qquad\Rightarrow\qquad \alpha=-1,\ \omega=1\] Comme \(\alpha<0\), le système est instable.`
      ),
    ],
  },
  'edo-laplace': {
    title: `EDO \u2192 Laplace — exemples guidés`,
    defaultMethod: METHODS.edo,
    examples: [
      ex(
        `Premier ordre avec échelon`,
        R`Résoudre \(y'(t)+2y(t)=U(t)\) avec \(y(0)=0\).`,
        R`\[(p+2)Y(p)=\frac{1}{p}\qquad\Rightarrow\qquad Y(p)=\frac{1}{p(p+2)}\qquad\Rightarrow\qquad y(t)=\frac{1}{2}\bigl(1-e^{-2t}\bigr)\]`,
        steps(
          R`Appliquer Laplace : \(\mathcal{L}\{y'\}=pY(p)-y(0)=pY(p)\).`,
          R`Écrire l'équation transformée : \((p+2)Y(p)=\frac{1}{p}\).`,
          R`Isoler \(Y(p)\), puis décomposer : \(\frac{1}{p(p+2)}=\frac{1}{2p}-\frac{1}{2(p+2)}\).`,
          R`Inverser terme à terme.`
        )
      ),
      ex(
        `Second ordre oscillant`,
        R`Résoudre \(y''(t)+y(t)=0\) avec \(y(0)=0\) et \(y'(0)=1\).`,
        R`\[(p^2+1)Y(p)=1\qquad\Rightarrow\qquad Y(p)=\frac{1}{p^2+1}\qquad\Rightarrow\qquad y(t)=\sin t\]`,
        steps(
          R`Utiliser \(\mathcal{L}\{y''\}=p^2Y(p)-p\,y(0)-y'(0)=p^2Y(p)-1\).`,
          R`Passer l'EDO en Laplace : \((p^2+1)Y(p)-1=0\).`,
          R`Isoler \(Y(p)\), puis reconnaître directement la forme \(\dfrac{1}{p^2+1}\).`
        )
      ),
    ],
  },
  'ci-terms': {
    title: `Conditions initiales non nulles — un exemple par formule`,
    defaultMethod: METHODS.edo,
    examples: [
      ex(
        R`Terme en \(y'\)`,
        R`Écrire \(\mathcal{L}\{y'(t)\}\) si \(y(0)=3\).`,
        R`\[\mathcal{L}\{y'(t)\}=pY(p)-3\]`
      ),
      ex(
        R`Terme en \(y''\)`,
        R`Écrire \(\mathcal{L}\{y''(t)\}\) si \(y(0)=2\) et \(y'(0)=-1\).`,
        R`\[\mathcal{L}\{y''(t)\}=p^2Y(p)-2p+1\]`
      ),
    ],
  },
  'ci-nulles': {
    title: `CI nulles — simplification immédiate`,
    defaultMethod: METHODS.edo,
    examples: [
      ex(
        `Ordre 2 avec entrée échelon`,
        R`Passer en Laplace \(y''+3y'+2y=U(t)\) avec CI nulles.`,
        R`\[(p^2+3p+2)Y(p)=\frac{1}{p}\qquad\Rightarrow\qquad Y(p)=\frac{1}{p(p+1)(p+2)}\]`
      ),
      ex(
        `Ordre 1 avec second membre amorti`,
        R`Passer en Laplace \(y'+y=e^{-t}\) avec CI nulles.`,
        R`\[(p+1)Y(p)=\frac{1}{p+1}\qquad\Rightarrow\qquad Y(p)=\frac{1}{(p+1)^2}\]`
      ),
    ],
  },
  'edo-plan': {
    title: `Plan de résolution d'une EDO`,
    examples: [
      ex(
        `Premier ordre complet`,
        R`Résoudre \(y'+y=1\) avec \(y(0)=2\).`,
        R`\[(p+1)Y(p)=\frac{1}{p}+2\qquad\Rightarrow\qquad Y(p)=\frac{1}{p}+\frac{1}{p+1}\qquad\Rightarrow\qquad y(t)=1+e^{-t}\]`,
        steps(
          R`Passer toute l'équation en fonction de \(Y(p)\) : \(pY(p)-2+Y(p)=1/p\).`,
          R`Isoler \(Y(p)\).`,
          R`Décomposer en éléments simples.`,
          R`Inverser avec les formes \(1/p\) et \(1/(p+1)\).`
        )
      ),
      ex(
        `Second ordre`,
        R`Résoudre \(y''+4y=4\) avec \(y(0)=0\) et \(y'(0)=0\).`,
        R`\[Y(p)=\frac{4}{p(p^2+4)}=\frac{1}{p}-\frac{p}{p^2+4}\qquad\Rightarrow\qquad y(t)=1-\cos(2t)\]`,
        steps(
          R`Passer en Laplace avec CI nulles : \((p^2+4)Y(p)=4/p\).`,
          R`Isoler \(Y(p)\).`,
          R`Décomposer en termes standards \(1/p\) et \(p/(p^2+4)\).`,
          R`Inverser pour obtenir la solution temporelle.`
        )
      ),
    ],
  },
  'relation-fondamentale': {
    title: R`Relation fondamentale \(\boldsymbol{Y(p)=H(p)E(p)}\)`,
    defaultMethod: METHODS.systems,
    examples: [
      ex(
        `Entrée échelon`,
        R`On prend \(H(p)=\dfrac{2}{p+1}\) et \(E(p)=\dfrac{1}{p}\). Déterminer \(Y(p)\).`,
        R`\[Y(p)=\frac{2}{p(p+1)}\]`
      ),
      ex(
        `Entrée impulsionnelle`,
        R`On prend \(H(p)=\dfrac{3}{p+2}\) et une entrée \(\delta(t)\). Déterminer \(Y(p)\).`,
        R`Comme \(E(p)=1\), on obtient \[Y(p)=\frac{3}{p+2}\]`
      ),
    ],
  },
  'system-inputs': {
    title: `Entrées standard — un exemple par ligne`,
    defaultMethod: METHODS.systems,
    examples: [
      ex(
        `Entrée impulsionnelle`,
        R`Pour \(H(p)=\dfrac{2}{p+1}\), déterminer la sortie à une entrée \(\delta(t)\).`,
        R`\[Y(p)=H(p)=\frac{2}{p+1}\qquad\Rightarrow\qquad y(t)=2e^{-t}\]`
      ),
      ex(
        `Entrée échelon`,
        R`Pour \(H(p)=\dfrac{3}{p+2}\), déterminer la sortie à une entrée \(U(t)\).`,
        R`\[Y(p)=\frac{H(p)}{p}=\frac{3}{p(p+2)}\qquad\Rightarrow\qquad y(t)=\frac{3}{2}\bigl(1-e^{-2t}\bigr)\]`
      ),
      ex(
        `Entrée rampe`,
        R`Pour \(H(p)=\dfrac{1}{p+1}\), déterminer la sortie à une entrée \(t\,U(t)\).`,
        R`\[Y(p)=\frac{H(p)}{p^2}=\frac{1}{p^2(p+1)}\]`
      ),
    ],
  },
  'values-limits': {
    title: `Valeurs limites — un exemple par formule`,
    defaultMethod: METHODS.limits,
    examples: [
      ex(
        `Valeur initiale`,
        R`Pour \(F(p)=\dfrac{2p+1}{p(p+1)}\), déterminer \(f(0^+)\).`,
        R`\[f(0^+)=\lim_{p\to\infty}pF(p)=\lim_{p\to\infty}\frac{2p+1}{p+1}=2\]`
      ),
      ex(
        `Valeur finale`,
        R`Pour \(Y(p)=\dfrac{5}{p(p+2)}\), déterminer \(\lim_{t\to+\infty}y(t)\).`,
        R`Le système est stable, donc \[\lim_{t\to+\infty}y(t)=\lim_{p\to 0}pY(p)=\frac{5}{2}\]`
      ),
      ex(
        R`Lecture par \(H(0)\)`,
        R`Pour \(H(p)=\dfrac{4}{p+2}\) excité par un échelon unité, déterminer la valeur finale.`,
        R`\[H(0)=\frac{4}{2}=2\qquad\Rightarrow\qquad y(+\infty)=2\]`
      ),
    ],
  },
  'system-orders': {
    title: `Systèmes d'ordre 1 et d'ordre 2 — exemples repères`,
    defaultMethod: METHODS.poles,
    examples: [
      ex(
        `Ordre 1`,
        R`Pour \(H(p)=\dfrac{3}{1+2p}\), donner la réponse indicielle.`,
        R`On écrit \(H(p)=\dfrac{3/2}{p+1/2}\), donc \[y(t)=3\bigl(1-e^{-t/2}\bigr)\]`
      ),
      ex(
        `Ordre 2 sur-amorti`,
        R`Pour un système d'ordre 2 avec \(\zeta=1.5\), qualifier le régime.`,
        R`Comme \(\zeta>1\), le régime est \[\text{sur-amorti}\]`
      ),
      ex(
        `Ordre 2 critique`,
        R`Pour un système d'ordre 2 avec \(\zeta=1\), qualifier le régime.`,
        R`Comme \(\zeta=1\), le régime est \[\text{amorti critique}\]`
      ),
      ex(
        `Ordre 2 sous-amorti`,
        R`Pour \(\zeta=0.5\) et \(\omega_n=4\), qualifier le régime et calculer \(\omega_d\).`,
        R`Comme \(0<\zeta<1\), le régime est sous-amorti et \[\omega_d=\omega_n\sqrt{1-\zeta^2}=4\sqrt{1-0.25}=2\sqrt{3}\]`
      ),
      ex(
        `Ordre 2 non amorti`,
        R`Pour \(\zeta=0\) et \(\omega_n=3\), qualifier le régime.`,
        R`Comme \(\zeta=0\), on a des \[\text{oscillations entretenues}\] avec \(\omega_d=\omega_n=3\).`
      ),
    ],
  },
  'black-formulas': {
    title: `Formules de Black — un exemple par structure`,
    defaultMethod: METHODS.schema,
    examples: [
      ex(
        `Montage en série`,
        R`Assembler en série \(G_1(p)=\dfrac{2}{p+1}\) et \(G_2(p)=3\).`,
        R`\[H(p)=G_1G_2=\frac{6}{p+1}\]`
      ),
      ex(
        `Montage en parallèle`,
        R`Assembler en parallèle \(G_1(p)=\dfrac{1}{p+1}\) et \(G_2(p)=\dfrac{2}{p+2}\).`,
        R`\[H(p)=\frac{1}{p+1}+\frac{2}{p+2}=\frac{3p+4}{(p+1)(p+2)}\]`
      ),
      ex(
        `Rétroaction négative`,
        R`Fermer en boucle \(G(p)=\dfrac{4}{p+1}\) avec \(H(p)=1\) en rétroaction négative.`,
        R`\[T(p)=\frac{G}{1+GH}=\frac{4/(p+1)}{1+4/(p+1)}=\frac{4}{p+5}\]`
      ),
      ex(
        `Rétroaction positive`,
        R`Fermer en boucle \(G(p)=\dfrac{2}{p+3}\) avec \(H(p)=1\) en rétroaction positive.`,
        R`\[T(p)=\frac{G}{1-GH}=\frac{2/(p+3)}{1-2/(p+3)}=\frac{2}{p+1}\]`
      ),
    ],
  },
  'node-shifts': {
    title: `Déplacements de nœuds — un exemple par règle`,
    defaultMethod: METHODS.schema,
    examples: [
      ex(
        `Nœud de prise vers l'aval`,
        R`On déplace un nœud de prise après \(G(p)=\dfrac{5}{p+1}\). Quel facteur appliquer ?`,
        R`\[\text{facteur}=\frac{1}{G(p)}=\frac{p+1}{5}\]`
      ),
      ex(
        `Nœud de prise vers l'amont`,
        R`On remonte un nœud de prise avant \(G(p)=\dfrac{5}{p+1}\). Quel facteur appliquer ?`,
        R`\[\text{facteur}=G(p)=\frac{5}{p+1}\]`
      ),
      ex(
        `Sommateur vers l'aval`,
        R`On déplace un sommateur après \(G(p)=\dfrac{2}{p+2}\). Quel facteur appliquer ?`,
        R`\[\text{facteur}=\frac{1}{G(p)}=\frac{p+2}{2}\]`
      ),
      ex(
        `Sommateur vers l'amont`,
        R`On déplace un sommateur avant un gain \(G(p)=3\). Quel facteur appliquer ?`,
        R`\[\text{facteur}=G(p)=3\]`
      ),
    ],
  },
  'block-edo': {
    title: `EDO \u2192 schéma fonctionnel`,
    examples: [
      ex(
        `Premier ordre`,
        R`Pour \(y'+2y=u\) avec CI nulles, déterminer \(Y/U\).`,
        R`\[(p+2)Y=U\qquad\Rightarrow\qquad \frac{Y}{U}=\frac{1}{p+2}\]`,
        steps(
          R`Passer l'EDO en Laplace avec CI nulles : \(pY+2Y=U\).`,
          R`Factoriser \(Y\).`,
          R`Lire le bloc unique \(\dfrac{Y}{U}\).`
        )
      ),
      ex(
        `Second ordre`,
        R`Pour \(y''+3y'+2y=u\) avec CI nulles, déterminer \(Y/U\).`,
        R`\[(p^2+3p+2)Y=U\qquad\Rightarrow\qquad \frac{Y}{U}=\frac{1}{p^2+3p+2}\]`,
        steps(
          R`Remplacer \(y''\) par \(p^2Y\) et \(y'\) par \(pY\).`,
          R`Regrouper tous les termes en \(Y\).`,
          R`Lire la fonction de transfert \(\dfrac{Y}{U}\).`
        )
      ),
    ],
  },
  'superposition': {
    title: `Plusieurs entrées — superposition`,
    defaultMethod: METHODS.systems,
    examples: [
      ex(
        `Deux voies additives simples`,
        R`Si \(H_1(p)=2\) sur l'entrée \(E\) et \(H_2(p)=3\) sur l'entrée \(F\), écrire la sortie.`,
        R`\[S(p)=2E(p)+3F(p)\]`
      ),
      ex(
        `Deux fonctions de transfert différentes`,
        R`Si \(H_1(p)=\dfrac{1}{p+1}\) et \(H_2(p)=\dfrac{2}{p+2}\), écrire \(S(p)\).`,
        R`\[S(p)=\frac{1}{p+1}E(p)+\frac{2}{p+2}F(p)\]`
      ),
    ],
  },
  'correspondances-immediates': {
    title: `Correspondances immédiates — lecture sans calcul`,
    defaultMethod: METHODS.inverseRead,
    examples: [
      ex(
        R`Forme \(\dfrac{1}{p+a}\)`,
        R`Lire immédiatement \(\mathcal{L}^{-1}\left\{\dfrac{1}{p+3}\right\}\).`,
        R`\[f(t)=e^{-3t}\]`
      ),
      ex(
        R`Forme \(\dfrac{1}{(p+a)^2}\)`,
        R`Lire immédiatement \(\mathcal{L}^{-1}\left\{\dfrac{5}{(p+2)^2}\right\}\).`,
        R`\[f(t)=5t\,e^{-2t}\]`
      ),
      ex(
        R`Structure \(p^2+\omega^2\)`,
        R`Pour \(F(p)=\dfrac{7}{p^2+49}\), reconnaître la famille temporelle.`,
        R`Le dénominateur est \(p^2+\omega^2\) avec \(\omega=7\) et le numérateur vaut \(\omega\), donc \[f(t)=\sin(7t)\]`
      ),
      ex(
        R`Structure \((p+a)^2+\omega^2\)`,
        R`Pour \(F(p)=\dfrac{p+1}{(p+1)^2+16}\), reconnaître la famille temporelle.`,
        R`On lit un cosinus amorti : \[f(t)=e^{-t}\cos(4t)\]`
      ),
    ],
  },
  'poles-behavior': {
    title: `Pôles \u2192 comportement`,
    defaultMethod: METHODS.poles,
    examples: [
      ex(
        `Pôle réel simple`,
        R`Que suggère le pôle simple \(p=-2\) ?`,
        R`On attend un terme exponentiel du type \[e^{-2t}\]`
      ),
      ex(
        `Pôle double`,
        R`Que suggère le pôle double \(p=-1\) ?`,
        R`On attend un terme du type \[t\,e^{-t}\]`
      ),
      ex(
        `Pôles complexes conjugués`,
        R`Que suggèrent les pôles \(-1\pm 3j\) ?`,
        R`On attend une oscillation amortie du type \[e^{-t}\sin(3t)\quad\text{ou}\quad e^{-t}\cos(3t)\]`
      ),
      ex(
        `Pôle à droite`,
        R`Que conclure si un pôle vaut \(p=+1\) ?`,
        R`Le système est \[\text{instable}\] car la partie réelle du pôle est positive.`
      ),
    ],
  },
  'systems-reading': {
    title: `Systèmes — lecture immédiate`,
    defaultMethod: METHODS.systems,
    examples: [
      ex(
        `Entrée impulsionnelle`,
        R`Pour \(H(p)=\dfrac{2}{p+1}\), quelle est la sortie à une entrée \(\delta(t)\) ?`,
        R`\[Y(p)=H(p)=\frac{2}{p+1}\qquad\Rightarrow\qquad y(t)=2e^{-t}\]`
      ),
      ex(
        `Entrée échelon`,
        R`Pour \(H(p)=\dfrac{3}{p+2}\), quelle est la sortie à une entrée \(U(t)\) ?`,
        R`\[Y(p)=\frac{H(p)}{p}=\frac{3}{p(p+2)}\qquad\Rightarrow\qquad y(t)=\frac{3}{2}\bigl(1-e^{-2t}\bigr)\]`
      ),
      ex(
        R`Lecture de \(H(0)\)`,
        R`Pour \(H(p)=\dfrac{4}{p+2}\), quelle est la valeur finale à un échelon unité ?`,
        R`\[H(0)=2\qquad\Rightarrow\qquad y(+\infty)=2\]`
      ),
    ],
  },
  'quick-detection': {
    title: `Détection rapide — un exemple par réflexe`,
    examples: [
      ex(
        `Fraction impropre`,
        R`Que faire avec \(F(p)=\dfrac{p^2+4p+5}{p+1}\) ?`,
        R`Commencer par la division euclidienne : \[F(p)=p+3+\frac{2}{p+1}\]`,
        steps(
          R`Comparer les degrés du numérateur et du dénominateur.`,
          R`Comme le degré du numérateur est plus grand, faire la division avant toute autre chose.`,
          R`Ce n'est qu'après cette division qu'on regarde les formes standards ou les éléments simples.`
        )
      ),
      ex(
        `Retard visible`,
        R`Que faire avec \(F(p)=e^{-3p}\dfrac{2}{p+1}\) ?`,
        R`Il faut isoler le retard : \[\mathcal{L}^{-1}\{F(p)\}=2e^{-(t-3)}U(t-3)\]`,
        steps(
          R`Repérer immédiatement le facteur \(e^{-3p}\).`,
          R`Inverser d'abord le bloc sans retard : \(\dfrac{2}{p+1}\to 2e^{-t}\).`,
          R`Décaler ensuite le résultat de \(3\) dans le temps.`
        )
      ),
      ex(
        `CI non nulles`,
        R`Que faut-il repérer dans \(y'+y=1\) avec \(y(0)=2\) ?`,
        R`Les conditions initiales ajoutent un terme : \[(p+1)Y(p)=\frac{1}{p}+2\]`,
        steps(
          R`Lire immédiatement la condition initiale non nulle.`,
          R`Appliquer \(\mathcal{L}\{y'\}=pY-y(0)\).`,
          R`Ne jamais écrire \(pY\) seul quand \(y(0)\neq 0\).`
        )
      ),
      ex(
        `Lecture système`,
        R`Que faire si l'on lit \(Y(p)=H(p)E(p)\) avec \(H(p)=\dfrac{3}{p+1}\) et \(E(p)=\dfrac{1}{p}\) ?`,
        R`\[Y(p)=\frac{3}{p(p+1)}\]`,
        steps(
          R`Identifier qu'il s'agit d'une lecture système, pas d'une EDO.`,
          R`Multiplier directement \(H(p)\) par \(E(p)\).`,
          R`Lire ensuite la réponse si besoin.`
        )
      ),
    ],
  },
  'stability-checks': {
    title: `Stabilité, normalisation, valeur initiale / finale`,
    examples: [
      ex(
        `Contrôle initial + final`,
        R`Pour \(Y(p)=\dfrac{2}{p(p+1)}\), vérifier rapidement cohérence initiale et finale.`,
        R`\[y(0^+)=\lim_{p\to\infty}pY(p)=0,\qquad y(+\infty)=\lim_{p\to 0}pY(p)=2\]`,
        steps(
          R`Calculer la valeur initiale avec \(\lim_{p\to\infty}pY(p)\).`,
          R`Vérifier que le système est stable avant d'utiliser la valeur finale.`,
          R`Appliquer ensuite \(\lim_{p\to 0}pY(p)\).`
        )
      ),
      ex(
        `Normalisation avant lecture`,
        R`Calculer \(\mathcal{L}^{-1}\left\{\dfrac{6}{(p+2)^2+9}\right\}\).`,
        R`\[f(t)=2e^{-2t}\sin(3t)\]`,
        steps(
          R`Reconnaître \((p+2)^2+9\) avec \(\omega=3\).`,
          R`Normaliser le numérateur : \(6=2\times 3\).`,
          R`Lire ensuite \(2e^{-2t}\sin(3t)\).`
        )
      ),
      ex(
        `TVF interdite`,
        R`Peut-on appliquer la valeur finale à \(Y(p)=\dfrac{1}{p(p-1)}\) ?`,
        R`Non : le pôle \(p=1\) est à droite, donc le système est instable et la TVF n'est pas applicable.`,
        steps(
          R`Factoriser le dénominateur pour repérer les pôles.`,
          R`Observer qu'un pôle vaut \(+1\).`,
          R`Conclure immédiatement que la condition de stabilité n'est pas satisfaite.`
        )
      ),
    ],
  },
};

let exampleModalEl = null;
let exampleModalKickerEl = null;
let exampleModalTitleEl = null;
let exampleModalBodyEl = null;
let exampleModalCloseEl = null;
let lastExampleTrigger = null;
let lastTouchExampleKey = null;
let lastTouchExampleTime = 0;

function isExampleModalOpen() {
  return Boolean(exampleModalEl && !exampleModalEl.hidden);
}

function getExampleEntry(key) {
  return EXAMPLE_LIBRARY[key] || null;
}

function exampleCountLabel(count) {
  return `${count} ex.`;
}

function modalKickerLabel(count) {
  return `${count} exemple${count > 1 ? 's' : ''} classique${count > 1 ? 's' : ''}`;
}

function show(id, btn = null, updateHash = true) {
  closeExampleModal(false);

  const button = btn || document.querySelector(`.tab[data-panel="${id}"]`);
  const panel = document.getElementById(`panel-${id}`);
  if (!button || !panel) {
    return;
  }

  document.querySelectorAll('.panel').forEach(currentPanel => {
    currentPanel.classList.remove('active');
    currentPanel.hidden = true;
  });

  tabs.forEach(tab => {
    tab.classList.remove('active');
    tab.setAttribute('aria-selected', 'false');
  });

  panel.classList.add('active');
  panel.hidden = false;
  button.classList.add('active');
  button.setAttribute('aria-selected', 'true');

  if (updateHash) {
    history.replaceState(null, '', `#${id}`);
  }
}

function ck(el) {
  if (!el) return;
  el.classList.toggle('done');
  const box = el.querySelector('.ckbox');
  if (box) {
    box.textContent = el.classList.contains('done') ? '☑' : '☐';
  }
  updateScore();
}

function updateScore() {
  const scoreEl = document.getElementById('score');
  if (!scoreEl) return;
  const total = document.querySelectorAll('.ckitem, .ck-item').length;
  const done = document.querySelectorAll('.ckitem.done, .ck-item.done').length;
  scoreEl.textContent = `${done} / ${total}`;
}

function resetAll() {
  document.querySelectorAll('.ckitem, .ck-item').forEach(el => {
    el.classList.remove('done');
    const box = el.querySelector('.ckbox');
    if (box) {
      box.textContent = '☐';
    }
  });
  updateScore();
}

function openFromHash() {
  const id = window.location.hash.replace('#', '');
  if (!id) return;
  const btn = document.querySelector(`.tab[data-panel="${id}"]`);
  if (btn) {
    show(id, btn, false);
  }
}

function normalizeLabel(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function sectionTitleMeta(text) {
  const label = normalizeLabel(text);

  const rules = [
    { tests: ['idee cle'], icon: '◎', tone: 'system' },
    { tests: ['transformees usuelles', 'correspondances immediates', 'lecture directe', 'lecture immediate', 'formes standard'], icon: '◉', tone: 'system' },
    { tests: ['proprietes', 'algorithme', 'reflexe examen', 'briques fondamentales', 'plan de resolution'], icon: '→', tone: 'method' },
    { tests: ['convolution', 'identites trigo'], icon: '∑', tone: 'system' },
    { tests: ['decalage', 'retard pur', 'signal par morceaux', 'double decalage'], icon: '⇢', tone: 'system' },
    { tests: ['cover-up', 'coverup', 'residus', 'normalisation', 'deja decompose', 'inverse'], icon: '◈', tone: 'inverse' },
    { tests: ['edo', 'ci ', 'ci non', 'ci nulles'], icon: 'ƒ', tone: 'method' },
    { tests: ['systemes', 'entrees standard', 'relation fondamentale', 'valeurs limites', 'ordre 1', 'ordre 2'], icon: '⚙', tone: 'system' },
    { tests: ['schema', 'black', 'superposition', 'noeuds', 'nœuds'], icon: '⇄', tone: 'system' },
    { tests: ['piege', 'erreur', 'detection rapide', 'poles'], icon: '!', tone: 'warn' },
  ];

  for (const rule of rules) {
    if (rule.tests.some(test => label.includes(test))) {
      return { icon: rule.icon, tone: rule.tone };
    }
  }

  return { icon: '•', tone: 'system' };
}

function decorateSectionTitles() {
  document.querySelectorAll('.ct').forEach(title => {
    if (title.dataset.decorated === 'true') return;

    const meta = sectionTitleMeta(title.textContent || '');
    title.dataset.icon = meta.icon;
    title.dataset.tone = meta.tone;
    title.dataset.decorated = 'true';
  });
}

function ensureExampleModalRefs() {
  if (exampleModalEl) return;

  exampleModalEl = document.getElementById('example-modal');
  exampleModalKickerEl = document.getElementById('example-modal-kicker');
  exampleModalTitleEl = document.getElementById('example-modal-title');
  exampleModalBodyEl = document.getElementById('example-modal-body');
  exampleModalCloseEl = document.getElementById('example-modal-close');
}

function renderExampleMath(container) {
  if (!container || typeof window.renderMathInElement !== 'function') return;
  window.renderMathInElement(container, MATH_RENDER_OPTIONS);
}

function emphasizeNonMathSegment(segment) {
  let output = segment;
  for (const pattern of EMPHASIS_PATTERNS) {
    output = output.replace(pattern, match => `<strong>${match}</strong>`);
  }
  return output;
}

function emphasizeExampleText(content) {
  if (!content) return content;

  const parts = content.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);
  return parts
    .map(part => {
      if (!part) return part;
      if (part.startsWith('\\[') || part.startsWith('\\(')) {
        return part;
      }
      return emphasizeNonMathSegment(part);
    })
    .join('');
}

function resolveExampleMethod(entry, example) {
  if (Array.isArray(example.method) && example.method.length > 0) {
    return example.method;
  }
  if (Array.isArray(entry.defaultMethod) && entry.defaultMethod.length > 0) {
    return entry.defaultMethod;
  }
  return steps(
    `Repérer la forme dominante dans l'énoncé.`,
    `Appliquer la propriété ou la ligne du tableau adaptée.`,
    `Écrire le résultat final sous la forme la plus lisible possible.`
  );
}

function buildMethodMarkup(method) {
  return `
    <ol class="example-steps">
      ${method.map(step => `<li class="example-step">${emphasizeExampleText(step)}</li>`).join('')}
    </ol>
  `;
}

function buildExampleCard(entry, example, index) {
  const method = resolveExampleMethod(entry, example);

  return `
    <article class="example-card">
      <span class="example-card-label">Exemple ${index + 1}</span>
      <h3 class="example-card-title">${example.title}</h3>
      <div class="example-block">
        <span class="example-block-label">Énoncé</span>
        <div class="example-block-body">${emphasizeExampleText(example.statement)}</div>
      </div>
      <div class="example-block">
        <span class="example-block-label">Démarche</span>
        <div class="example-block-body">${buildMethodMarkup(method)}</div>
      </div>
      <div class="example-block">
        <span class="example-block-label">Résultat attendu</span>
        <div class="example-block-body">${emphasizeExampleText(example.result)}</div>
      </div>
    </article>
  `;
}

function openExampleModal(exampleKey, sourceEl = null) {
  const entry = getExampleEntry(exampleKey);
  if (!entry) return;

  ensureExampleModalRefs();
  if (!exampleModalEl || !exampleModalTitleEl || !exampleModalBodyEl) return;

  lastExampleTrigger = sourceEl || document.activeElement;
  const count = entry.examples.length;

  if (exampleModalKickerEl) {
    exampleModalKickerEl.textContent = modalKickerLabel(count);
  }

  exampleModalTitleEl.innerHTML = entry.title;
  exampleModalBodyEl.innerHTML = entry.examples
    .map((example, index) => buildExampleCard(entry, example, index))
    .join('');

  renderExampleMath(exampleModalTitleEl);
  renderExampleMath(exampleModalBodyEl);

  exampleModalEl.hidden = false;
  document.body.classList.add('modal-open');

  if (exampleModalCloseEl) {
    exampleModalCloseEl.focus();
  }
}

function closeExampleModal(restoreFocus = true) {
  ensureExampleModalRefs();
  if (!exampleModalEl || exampleModalEl.hidden) return;

  exampleModalEl.hidden = true;
  document.body.classList.remove('modal-open');
  lastTouchExampleKey = null;
  lastTouchExampleTime = 0;

  if (exampleModalBodyEl) {
    exampleModalBodyEl.innerHTML = '';
  }

  if (restoreFocus && lastExampleTrigger && typeof lastExampleTrigger.focus === 'function') {
    lastExampleTrigger.focus();
  }
}

function handleExampleDblClick(event) {
  event.preventDefault();
  openExampleModal(event.currentTarget.dataset.exampleKey, event.currentTarget);
}

function handleExampleKeydown(event) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  openExampleModal(event.currentTarget.dataset.exampleKey, event.currentTarget);
}

function handleExampleTouchEnd(event) {
  const target = event.currentTarget;
  const key = target.dataset.exampleKey;
  const now = Date.now();
  const isSameTarget = lastTouchExampleKey === key;
  const isQuickEnough = now - lastTouchExampleTime <= EXAMPLE_DOUBLE_TAP_DELAY;

  if (isSameTarget && isQuickEnough) {
    event.preventDefault();
    lastTouchExampleKey = null;
    lastTouchExampleTime = 0;
    openExampleModal(key, target);
    return;
  }

  lastTouchExampleKey = key;
  lastTouchExampleTime = now;
}

function initExampleTargets() {
  document.querySelectorAll('[data-example-key]').forEach(target => {
    if (target.dataset.exampleReady === 'true') return;

    const entry = getExampleEntry(target.dataset.exampleKey);
    if (!entry) return;

    const count = entry.examples.length;
    const title = (target.textContent || '').replace(/\s+/g, ' ').trim();

    target.classList.add('example-target');
    target.tabIndex = 0;
    target.dataset.exampleCountLabel = exampleCountLabel(count);
    target.dataset.exampleReady = 'true';
    target.setAttribute('role', 'button');
    target.setAttribute('aria-haspopup', 'dialog');
    target.setAttribute('aria-controls', 'example-modal');
    target.setAttribute(
      'aria-label',
      `Ouvrir ${count} exemple${count > 1 ? 's' : ''} pour ${title || 'cette section'}`
    );

    target.addEventListener('dblclick', handleExampleDblClick);
    target.addEventListener('keydown', handleExampleKeydown);
    target.addEventListener('touchend', handleExampleTouchEnd, { passive: false });
  });
}

function initExampleModal() {
  ensureExampleModalRefs();
  if (!exampleModalEl) return;

  exampleModalEl
    .querySelectorAll('[data-example-close="true"]')
    .forEach(node => node.addEventListener('click', () => closeExampleModal()));

  if (exampleModalCloseEl) {
    exampleModalCloseEl.addEventListener('click', () => closeExampleModal());
  }
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && isExampleModalOpen()) {
    event.preventDefault();
    closeExampleModal();
    return;
  }

  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (!document.activeElement || !document.activeElement.classList.contains('tab')) return;

  event.preventDefault();
  const currentIndex = tabs.indexOf(document.activeElement);
  if (currentIndex === -1) return;

  const delta = event.key === 'ArrowRight' ? 1 : -1;
  const nextIndex = (currentIndex + delta + tabs.length) % tabs.length;
  const nextTab = tabs[nextIndex];
  if (!nextTab) return;

  nextTab.focus();
  show(nextTab.dataset.panel, nextTab);
});

window.addEventListener('hashchange', openFromHash);

document.addEventListener('DOMContentLoaded', () => {
  decorateSectionTitles();
  initExampleTargets();
  initExampleModal();
  updateScore();

  const activeTab = document.querySelector('.tab.active') || tabs[0];
  if (activeTab) {
    show(activeTab.dataset.panel, activeTab, false);
  }

  openFromHash();
});

window.show = show;
window.ck = ck;
window.updateScore = updateScore;
window.resetAll = resetAll;
window.openExampleModal = openExampleModal;
