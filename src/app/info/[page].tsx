import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Construction } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import { Button } from '@/components/ui';

const P = ({ children }: { children: ReactNode }) => <Text style={s.p}>{children}</Text>;
const B = ({ children }: { children: ReactNode }) => <Text style={{ fontWeight: '700' }}>{children}</Text>;
const H = ({ children }: { children: ReactNode }) => <Text style={s.h2}>{children}</Text>;
const H3 = ({ children }: { children: ReactNode }) => <Text style={s.h3}>{children}</Text>;
const Li = ({ items }: { items: string[] }) => (
  <View style={{ gap: 6, marginBottom: 12 }}>
    {items.map((t) => (
      <View key={t} style={{ flexDirection: 'row', gap: 8 }}>
        <Text style={s.p}>•</Text>
        <Text style={[s.p, { flex: 1, marginBottom: 0 }]}>{t}</Text>
      </View>
    ))}
  </View>
);

const SHIPPING: [string, string][] = [
  ['Allemagne', '6,50€'], ['Autriche', '9,50€'], ['Belgique', '11,90€'], ['Bulgarie', '21,95€'], ['Chypre', '21,95€'],
  ['Croatie', '21,95€'], ['Danemark', '16,95€'], ['Espagne*', '17,85€'], ['Finlande', '14,90€'], ['Grèce*', '21,95€'],
  ['Hongrie', '21,95€'], ['Irlande', '21,95€'], ['Italie', '11,90€'], ['Lettonie', '21,95€'], ['Lituanie', '21,95€'],
  ['Luxembourg', '12,95€'], ['Malte', '21,95€'], ['Pays-Bas', '11,90€'], ['Portugal*', '17,50€'], ['République tchèque', '21,95€'],
  ['Roumanie', '21,95€'], ['Slovaquie', '21,95€'], ['Slovénie', '21,95€'], ['Suède', '17,85€'],
];

function About() {
  return (
    <>
      <Text style={s.h1}>Qui Sommes Nous</Text>
      <P>🚘 <B>PARTSLINE</B> – Pièces détachées de qualité et entretien professionnel pour votre voiture.</P>
      <P><B>Magasin et entrepôt de pièces automobiles</B> : la garantie d&apos;un avenir serein. Notre entrepôt compte plus de 35 000 références.</P>
      <P>
        Notre boutique en ligne propose un large choix de pièces automobiles de fabricants renommés. Vous y trouverez tout le nécessaire pour
        l&apos;entretien et la réparation de votre véhicule : moteur, transmission, marchepieds, freins, électricité et plus encore. Nous collaborons
        avec les plus grands fabricants afin de garantir des produits de haute qualité.
      </P>
      <H>Un catalogue régulièrement mis à jour</H>
      <P>Notre catalogue couvre de nombreuses marques et modèles, et s’enrichit en permanence. Descriptions détaillées et spécifications techniques vous aident à faire un choix éclairé.</P>
      <H>Pourquoi acheter des pièces en ligne ?</H>
      <P>Nous respectons votre budget : promotions, offres spéciales et réductions régulières. La recherche est simple : utilisez la barre de recherche, contactez un conseiller ou choisissez par marque de véhicule.</P>
      <Button title="← Retour à l’accueil" variant="outline" onPress={() => router.navigate('/')} style={{ alignSelf: 'flex-start', marginTop: 16 }} />
    </>
  );
}

function Livraison() {
  return (
    <>
      <Text style={s.h1}>INFORMATIONS SUR LA LIVRAISON</Text>
      <P>Nous expédions par défaut avec DHL, UPS ou Raben.</P>
      <P>DHL • UPS • Raben</P>
      <H>France</H>
      <P>
        Pour les envois en France métropolitaine, nous appliquons un tarif forfaitaire de <B>12.00 €</B> par commande. La livraison n&apos;est pas
        possible aux départements français d&apos;outre-mer. Il n&apos;est pas possible de récupérer les produits en personne.
      </P>
      <H>Les frais de port à l’étranger</H>
      <View style={s.table}>
        {SHIPPING.map(([c, p], i) => (
          <View key={c} style={[s.tr, i % 2 === 1 && { backgroundColor: colors.white }]}>
            <Text style={{ flex: 1, color: colors.gray800 }}>{c}</Text>
            <Text style={{ fontWeight: '600' }}>{p}</Text>
          </View>
        ))}
        <Text style={{ padding: 10, fontSize: 12, color: colors.gray600 }}>* pas de livraison possible aux îles Canaries, aux îles grecques, aux îles portugaises et aux DROM</Text>
      </View>
      <H>Livraison d&apos;articles encombrants</H>
      <P>
        Un supplément pour colis volumineux s&apos;applique à chaque article encombrant acheté (indiqué sur la page du produit) et s&apos;ajoute aux frais
        de livraison standard. Lors de la commande d’articles encombrants, indiquez votre numéro de téléphone.
      </P>
      <H>Délais de livraison</H>
      <P>2–4 jours ouvrables en France (si en stock principal) ou 4–6 jours (si à commander dans un autre entrepôt). Dans des cas particuliers : 7–14 jours (indiqué sur la page produit concernée).</P>
      <P>Pour les autres pays de l&apos;UE, ajouter 1–4 jours au délai français.</P>
      <P>Pas de livraison les samedis, dimanches et jours fériés.</P>
    </>
  );
}

function Retours() {
  return (
    <>
      <Text style={s.h1}>Retours et Garantie</Text>
      <H>Politique de retour</H>
      <P>Vous pouvez retourner le produit dans les 14 jours suivant l&apos;achat.</P>
      <P>Le produit doit être retourné non utilisé et dans son emballage d&apos;origine intact. Les produits électriques ne sont pas repris.</P>
      <P>
        Avant d&apos;installer une nouvelle pièce sur un véhicule, le mécanicien doit s&apos;assurer qu&apos;il s&apos;agit bien de la pièce requise. Pour ce
        faire, il est nécessaire de comparer visuellement l&apos;ancienne pièce démontée avec la nouvelle, ainsi que leurs dimensions principales. En cas
        d&apos;emballage transparent scellé, il est impératif, au minimum, de comparer attentivement les deux pièces sans ouvrir l&apos;emballage et, si
        possible, de comparer également leurs dimensions principales et de vérifier l&apos;intégralité du contenu.
      </P>
      <Li
        items={[
          "Les réclamations concernant un contenu incomplet ou des dommages après ouverture de l'emballage transparent scellé ne seront pas acceptées !",
          "Après une tentative d'installation, les réclamations pour non-conformité d'une nouvelle pièce ne seront pas acceptées si la comparaison visuelle et dimensionnelle pouvait être effectuée avant l’ouverture.",
          "Les réclamations pour non-conformité d'une pièce neuve sous emballage transparent scellé ne sont pas acceptées si la comparaison avec l'ancienne pièce était possible mais n'a pas été effectuée.",
        ]}
      />
      <P>L&apos;emballage transparent permet au mécanicien d&apos;examiner attentivement la pièce avant ouverture et de s&apos;assurer de sa conformité avec la pièce d&apos;origine et de son intégralité.</P>
      <P>Les frais de retour sont à la charge de l&apos;acheteur.</P>
      <P>Votre colis peut rester à l&apos;agence Nova Poshta pendant 5 jours ouvrables à compter de sa réception. Passé ce délai, il sera renvoyé sans préavis.</P>
      <H3>1. Retour et échange de marchandises conformes</H3>
      <P>
        Vous pouvez refuser votre commande à tout moment avant sa réception et dans un délai de 14 jours après réception. Le retour de marchandises en bon
        état est possible si leur présentation (intégrité de l&apos;emballage, des scellés et des étiquettes), leurs propriétés de consommation, ainsi
        qu&apos;un document confirmant l&apos;achat et les conditions des marchandises concernées (bon de commande) sont conservés.
      </P>
      <P>
        En cas de retour de marchandises en bon état, PARTSLINE procédera au remboursement dans un délai maximum de 7 jours à compter de la réception des
        marchandises et de votre demande écrite. Durant ce délai, nous nous réservons le droit d&apos;examiner les marchandises (selon la loi — 30 à 60 jours).
      </P>
      <P>
        Vous disposez d&apos;un droit d&apos;échanger un produit en bon état contre un produit similaire dans un délai de 14 jours (hors jour d&apos;achat) si
        le produit ne vous convient pas. Les produits à caractéristiques spécifiques destinés à l’usage exclusif de l’acheteur ne sont pas échangeables. Si
        aucun produit similaire n’est disponible, vous pouvez refuser le produit et demander un remboursement. Si le produit fait partie d’un ensemble, le
        retour ne peut concerner que l’ensemble complet.
      </P>
      <H3>2. Réclamations pour marchandises non conformes</H3>
      <P>
        Une marchandise non conforme est une marchandise défectueuse qui ne peut garantir le bon fonctionnement. Elle doit correspondre à sa description sur
        le site. Les différences mineures d’apparence ne constituent pas un défaut. L’aspect, l’intégralité et la quantité doivent être vérifiés à la
        réception. Après réception, aucune réclamation sur des défauts extérieurs, quantité, intégralité ou présentation n’est acceptée.
      </P>
      <P>
        Vous avez le droit de refuser le contrat de vente, de retourner la marchandise non conforme et d’exiger le remboursement. Toute demande doit être
        formulée par écrit via un formulaire de demande.
      </P>
      <H3>3. Procédure de retour des marchandises</H3>
      <P>Pour tout retour, il faut :</P>
      <Li items={['remplir un formulaire de demande de retour ;', 'joindre une copie du bon de commande.']} />
      <P>Pour un retour de marchandises conformes : retourner dans l’emballage d’origine, au complet, sans défaut, avec tous les composants/accessoires mentionnés dans la documentation technique.</P>
      <P>Pour un retour de marchandises non conformes, ajouter :</P>
      <Li
        items={[
          'un certificat et une conclusion du garage attestant de l’installation et de l’inadéquation ;',
          'copie du bon de commande et de la facture du garage ;',
          'copie de l’agrément du garage pour ce type d’intervention ;',
          'copie du certificat de conformité relatif aux prestations ;',
          'justificatif d’achat de la marchandise chez le vendeur.',
        ]}
      />
      <P>
        Conformément à la législation, pour les produits hors garantie, le vendeur est responsable des défauts antérieurs à la livraison si l’acheteur le
        prouve. Pour les produits sous garantie, le vendeur n’est pas responsable si le défaut résulte d’une violation des règles d’utilisation, de stockage
        ou de transport, d’un acte de tiers ou de force majeure.
      </P>
      <P>
        Le vendeur est tenu d’accepter la marchandise non conforme et, si nécessaire, d’en vérifier la qualité (jusqu’à 30 jours, ou 60 jours pour des
        produits fabriqués hors d’Ukraine). Si la réparation est impossible, sur présentation d’un rapport d’expertise dans les délais légaux, un
        remplacement ou un remboursement intégral est effectué dans les 10 jours à compter de cette demande.
      </P>
      <P>
        Pour toute information complémentaire et l’étude individuelle de votre réclamation, adressez une demande écrite au service commercial de PARTSLINE
        en décrivant précisément le problème. Nous répondrons dans un délai de 5 jours ouvrables.
      </P>
    </>
  );
}

const PAGES: Record<string, { title: string; C: () => React.JSX.Element }> = {
  about: { title: 'Qui Sommes Nous', C: About },
  livraison: { title: 'Informations Livraison', C: Livraison },
  retours: { title: 'Retours et Garantie', C: Retours },
};

export default function InfoPage() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const def = PAGES[page ?? ''];
  if (!def) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.white }}>
        <Stack.Screen options={{ title: 'Carrière' }} />
        <Construction size={40} color={colors.gray400} />
        <Text style={{ fontSize: 18, fontWeight: '600' }}>En développement</Text>
      </View>
    );
  }
  return (
    <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: def.title }} />
      <def.C />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '700', marginBottom: 16, color: colors.gray900 },
  h2: { fontSize: 19, fontWeight: '600', marginTop: 20, marginBottom: 10, color: colors.gray900 },
  h3: { fontSize: 17, fontWeight: '600', marginTop: 12, marginBottom: 10, color: colors.gray900 },
  p: { fontSize: 15, lineHeight: 22, color: colors.gray800, marginBottom: 12 },
  table: { backgroundColor: colors.gray50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray200, overflow: 'hidden' },
  tr: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8 },
});
