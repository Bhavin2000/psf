import "server-only";
import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { getSite } from "@/lib/site";
import { getAnyEvent } from "./content";
import { donationNo, type Donation } from "./donations";
import { longDate, methodLabel, rupees } from "./format";

const font = (f: string) => path.join(process.cwd(), "assets", "fonts", f);
for (const [family, file] of [["Jakarta", "plus-jakarta-sans-latin"], ["JakartaExt", "plus-jakarta-sans-latin-ext"], ["Deva", "noto-sans-devanagari-devanagari"]]) {
  Font.register({ family, fonts: [400, 700].map((w) => ({ src: font(`${file}-${w}-normal.woff`), fontWeight: w })) });
}
Font.registerHyphenationCallback((w) => [w]);

const s = StyleSheet.create({
  page: { padding: 48, fontFamily: ["Jakarta", "JakartaExt", "Deva"], fontSize: 10.5, color: "#1b1f1c", lineHeight: 1.5 },
  bar: { height: 6, backgroundColor: "#1f6b45", marginBottom: 28 },
  bold: { fontWeight: 700 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#e7e3da" },
  mute: { color: "#5e655f" },
  value: { fontWeight: 700, maxWidth: 300, textAlign: "right" },
});

const Row = ({ k, v }: { k: string; v?: string | null }) => (v ? <View style={s.row}><Text style={s.mute}>{k}</Text><Text style={s.value}>{v}</Text></View> : null);

/** One page per donation. English only, because it is a financial document. */
export async function receiptPdf(list: Donation[]): Promise<Buffer> {
  const site = await getSite();
  const rows = await Promise.all(list.map(async (d) => ({ d, drive: d.eventSlug ? (await getAnyEvent(d.eventSlug))?.title.en : "General fund" })));
  return renderToBuffer(
    <Document title={`Donation receipt · ${site.name}`} author={site.name}>
      {rows.map(({ d, drive }) => (
        <Page key={d.id} size="A4" style={s.page}>
          <View style={s.bar} />
          <Text style={[s.bold, { fontSize: 18, lineHeight: 1.3 }]}>{site.name}</Text>
          <Text style={s.mute}>{[site.addressLine, site.city].filter(Boolean).join(", ")}</Text>
          <Text style={s.mute}>{[site.regNo && `Reg. no. ${site.regNo}`, site.pan && `PAN ${site.pan}`, site.has80G && site.no80G && `80G ${site.no80G}`].filter(Boolean).join(" · ")}</Text>
          <Text style={[s.bold, { fontSize: 22, marginTop: 28, marginBottom: 4, lineHeight: 1.3 }]}>Donation receipt</Text>
          {d.isTest && <Text style={{ color: "#a33a2b", fontWeight: 700, marginBottom: 6 }}>TEST PAYMENT. No money was received. Not valid for tax.</Text>}
          <View style={{ marginTop: 12 }}>
            <Row k="Receipt no." v={d.receiptNo} />
            <Row k="Donation ID" v={donationNo(d)} />
            <Row k="Date" v={d.paidAt && longDate(d.paidAt)} />
            <Row k="Received from" v={d.donorName} />
            <Row k="Donor PAN" v={d.pan} />
            <Row k="Donor address" v={d.address} />
            <Row k="Towards" v={drive} />
            <Row k="Paid by" v={methodLabel(d.method)} />
            <Row k="Payment reference" v={d.rzpPaymentId} />
            <Row k="Amount" v={rupees(d.amountPaise / 100)} />
          </View>
          {site.has80G && (
            <Text style={{ marginTop: 20 }}>
              {d.pan ? `Donations to ${site.name} are eligible for deduction under section 80G of the Income Tax Act, 1961, subject to its conditions.` : "No PAN was given with this donation, so it cannot be used for an 80G claim."}
            </Text>
          )}
          <Text style={[s.mute, { marginTop: 40 }]}>For {site.name}</Text>
          <Text style={s.mute}>Authorised signatory</Text>
        </Page>
      ))}
    </Document>,
  );
}


