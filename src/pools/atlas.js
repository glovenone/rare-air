// Editorial snapshots, no network access during compilation.
// UN membership dates reflect the UN's own treatment of successor states.
// https://www.un.org/en/about-us/member-states
// https://unstats.un.org/unsd/methodology/m49/ via datasets/country-codes
// International boundaries checked against the public-domain World Factbook
// (iancoleman/cia_world_factbook_api). Include overseas land borders and
// Hans Island. Omit prompts at risk of conflicting territorial interpretations.
// ISO alpha-3, alpha-2, region, finest M49 subdivision, admission, UN neighbours.
const members = `
AFG AF 142 034 1946 CNIRPKTJTMUZ
ALB AL 150 039 1955 GRMEMK
DZA DZ 002 015 1962 LYMAMLMRNETN
AND AD 150 039 1993 ESFR
AGO AO 002 017 1976 CDCGNAZM
ATG AG 019 029 1981 -
ARG AR 019 005 1945 BOBRCLPYUY
ARM AM 142 145 1992 AZGEIRTR
AUS AU 009 053 1945 -
AUT AT 150 155 1955 CHCZDEHUITLISISK
AZE AZ 142 145 1992 AMGEIRRUTR
BHS BS 019 029 1973 -
BHR BH 142 145 1971 -
BGD BD 142 034 1974 INMM
BRB BB 019 029 1966 -
BLR BY 150 151 1945 LTLVPLRUUA
BEL BE 150 155 1945 DEFRLUNL
BLZ BZ 019 013 1981 GTMX
BEN BJ 002 011 1960 BFNENGTG
BTN BT 142 034 1971 CNIN
BOL BO 019 005 1945 ARBRCLPEPY
BIH BA 150 039 1992 HRMERS
BWA BW 002 018 1966 NAZAZMZW
BRA BR 019 005 1945 ARBOCOFRGYPEPYSRUYVE
BRN BN 142 035 1984 MY
BGR BG 150 151 1955 GRMKRORSTR
BFA BF 002 011 1960 BJCIGHMLNETG
BDI BI 002 014 1962 CDRWTZ
CPV CV 002 011 1975 -
KHM KH 142 035 1955 LATHVN
CMR CM 002 017 1960 CFCGGAGQNGTD
CAN CA 019 021 1945 DKUS
CAF CF 002 017 1960 CDCGCMSDSSTD
TCD TD 002 017 1960 CFCMLYNENGSD
CHL CL 019 005 1945 ARBOPE
CHN CN 142 030 1945 AFBTINKGKPKZLAMMMNNPPKRUTJVN
COL CO 019 005 1945 BRECPAPEVE
COM KM 002 014 1975 -
COG CG 002 017 1960 AOCDCFCMGA
CRI CR 019 013 1945 NIPA
HRV HR 150 039 1992 BAHUMERSSI
CUB CU 019 029 1945 -
CYP CY 142 145 1960 -
CZE CZ 150 151 1993 ATDEPLSK
PRK KP 142 030 1991 CNKRRU
COD CD 002 017 1960 AOBICFCGRWSSTZUGZM
DNK DK 150 154 1945 CADE
DJI DJ 002 014 1977 ERETSO
DMA DM 019 029 1978 -
DOM DO 019 029 1945 HT
ECU EC 019 005 1945 COPE
EGY EG 002 015 1945 ILLYSD
SLV SV 019 013 1945 GTHN
GNQ GQ 002 017 1968 CMGA
ERI ER 002 014 1993 DJETSD
EST EE 150 154 1991 LVRU
SWZ SZ 002 018 1968 MZZA
ETH ET 002 014 1945 DJERKESDSOSS
FJI FJ 009 054 1970 -
FIN FI 150 154 1955 NORUSE
FRA FR 150 155 1945 ADBEBRCHDEESITLUMCNLSR
GAB GA 002 017 1960 CGCMGQ
GMB GM 002 011 1965 SN
GEO GE 142 145 1992 AMAZRUTR
DEU DE 150 155 1973 ATBECHCZDKFRLUNLPL
GHA GH 002 011 1957 BFCITG
GRC GR 150 039 1945 ALBGMKTR
GRD GD 019 029 1974 -
GTM GT 019 013 1945 BZHNMXSV
GIN GN 002 011 1958 CIGWLRMLSLSN
GNB GW 002 011 1974 GNSN
GUY GY 019 005 1966 BRSRVE
HTI HT 019 029 1945 DO
HND HN 019 013 1945 GTNISV
HUN HU 150 151 1955 ATHRRORSSISKUA
ISL IS 150 154 1946 -
IND IN 142 034 1945 BDBTCNMMNPPK
IDN ID 142 035 1950 MYPGTL
IRN IR 142 034 1945 AFAMAZIQPKTMTR
IRQ IQ 142 145 1945 IRJOKWSASYTR
IRL IE 150 154 1955 GB
ISR IL 142 145 1949 EGJOLBSY
ITA IT 150 039 1955 ATCHFRSISM
CIV CI 002 011 1960 BFGHGNLRML
JAM JM 019 029 1962 -
JPN JP 142 030 1956 -
JOR JO 142 145 1955 ILIQSASY
KAZ KZ 142 143 1992 CNKGRUTMUZ
KEN KE 002 014 1963 ETSOSSTZUG
KIR KI 009 057 1999 -
KWT KW 142 145 1963 IQSA
KGZ KG 142 143 1992 CNKZTJUZ
LAO LA 142 035 1955 CNKHMMTHVN
LVA LV 150 154 1991 BYEELTRU
LBN LB 142 145 1945 ILSY
LSO LS 002 018 1966 ZA
LBR LR 002 011 1945 CIGNSL
LBY LY 002 015 1955 DZEGNESDTDTN
LIE LI 150 155 1990 ATCH
LTU LT 150 154 1991 BYLVPLRU
LUX LU 150 155 1945 BEDEFR
MDG MG 002 014 1960 -
MWI MW 002 014 1964 MZTZZM
MYS MY 142 035 1957 BNIDTH
MDV MV 142 034 1965 -
MLI ML 002 011 1960 BFCIDZGNMRNESN
MLT MT 150 039 1964 -
MHL MH 009 057 1991 -
MRT MR 002 011 1961 DZMLSN
MUS MU 002 014 1968 -
MEX MX 019 013 1945 BZGTUS
FSM FM 009 057 1991 -
MCO MC 150 155 1993 FR
MNG MN 142 030 1961 CNRU
MNE ME 150 039 2006 ALBAHRRS
MAR MA 002 015 1956 DZES
MOZ MZ 002 014 1975 MWSZTZZAZMZW
MMR MM 142 035 1948 BDCNINLATH
NAM NA 002 018 1990 AOBWZAZM
NRU NR 009 057 1999 -
NPL NP 142 034 1955 CNIN
NLD NL 150 155 1945 BEDEFR
NZL NZ 009 053 1945 -
NIC NI 019 013 1945 CRHN
NER NE 002 011 1960 BFBJDZLYMLNGTD
NGA NG 002 011 1960 BJCMNETD
MKD MK 150 039 1993 ALBGGRRS
NOR NO 150 154 1945 FIRUSE
OMN OM 142 145 1971 AESAYE
PAK PK 142 034 1947 AFCNINIR
PLW PW 009 057 1994 -
PAN PA 019 013 1945 COCR
PNG PG 009 054 1975 ID
PRY PY 019 005 1945 ARBOBR
PER PE 019 005 1945 BOBRCLCOEC
PHL PH 142 035 1945 -
POL PL 150 151 1945 BYCZDELTRUSKUA
PRT PT 150 039 1955 ES
QAT QA 142 145 1971 SA
KOR KR 142 030 1991 KP
MDA MD 150 151 1992 ROUA
ROU RO 150 151 1955 BGHUMDRSUA
RUS RU 150 151 1945 AZBYCNEEFIGEKPKZLTLVMNNOPLUA
RWA RW 002 014 1962 BICDTZUG
KNA KN 019 029 1983 -
LCA LC 019 029 1979 -
VCT VC 019 029 1980 -
WSM WS 009 061 1976 -
SMR SM 150 039 1992 IT
STP ST 002 017 1975 -
SAU SA 142 145 1945 AEIQJOKWOMQAYE
SEN SN 002 011 1960 GMGNGWMLMR
SRB RS 150 039 2000 BABGHRHUMEMKRO
SYC SC 002 014 1976 -
SLE SL 002 011 1961 GNLR
SGP SG 142 035 1965 -
SVK SK 150 151 1993 ATCZHUPLUA
SVN SI 150 039 1992 ATHRHUIT
SLB SB 009 054 1978 -
SOM SO 002 014 1960 DJETKE
ZAF ZA 002 018 1945 BWLSMZNASZZW
SSD SS 002 014 2011 CDCFETKESDUG
ESP ES 150 039 1955 ADFRGBMAPT
LKA LK 142 034 1955 -
SDN SD 002 015 1956 CFEGERETLYSSTD
SUR SR 019 005 1975 BRFRGY
SWE SE 150 154 1946 FINO
CHE CH 150 155 2002 ATDEFRITLI
SYR SY 142 145 1945 ILIQJOLBTR
TJK TJ 142 143 1992 AFCNKGUZ
THA TH 142 035 1946 KHLAMMMY
TLS TL 142 035 2002 ID
TGO TG 002 011 1960 BFBJGH
TON TO 009 061 1999 -
TTO TT 019 029 1962 -
TUN TN 002 015 1956 DZLY
TUR TR 142 145 1945 AMAZBGGEGRIQIRSY
TKM TM 142 143 1992 AFIRKZUZ
TUV TV 009 061 2000 -
UGA UG 002 014 1962 CDKERWSSTZ
UKR UA 150 151 1945 BYHUMDPLRORUSK
ARE AE 142 145 1971 OMSA
GBR GB 150 154 1945 ESIE
TZA TZ 002 014 1961 BICDKEMWMZRWUGZM
USA US 019 021 1945 CAMX
URY UY 019 005 1945 ARBR
UZB UZ 142 143 1992 AFKGKZTJTM
VUT VU 009 054 1981 -
VEN VE 019 005 1945 BRCOGY
VNM VN 142 035 1977 CNKHLA
YEM YE 142 145 1947 OMSA
ZMB ZM 002 014 1964 AOBWCDMWMZNATZZW
ZWE ZW 002 014 1980 BWMZZAZM
`.trim().split("\n").map(line => line.split(" "));

// Men's finals, 1986–2022. Public domain match records from
// https://github.com/openfootball/worldcup.json. Group, teams, goals.
// X marks knockout fixtures in order: last 16, quarters, semis, third, final.
// Historical sides retain their tournament names.
const finals = `
1986 A.BG.IT.11 A.AR.KR.31 A.IT.AR.11 A.KR.BG.11 A.KR.IT.23 A.AR.BG.20 B.BE.MX.12 B.PY.IQ.10 B.MX.PY.11 B.IQ.BE.12 B.IQ.MX.01 B.PY.BE.22 C.CA.FR.01 C.SU.HU.60 C.FR.SU.11 C.HU.CA.20 C.HU.FR.03 C.SU.CA.20 D.ES.BR.01 D.DZ.NIr.11 D.BR.DZ.10 D.NIr.ES.12 D.NIr.BR.03 D.DZ.ES.03 E.UY.WG.11 E.Sco.DK.01 E.WG.Sco.21 E.DK.UY.61 E.DK.WG.20 E.Sco.UY.00 F.MA.PL.00 F.PT.Eng.10 F.Eng.MA.00 F.PL.PT.10 F.PT.MA.13 F.Eng.PL.30 X.MX.BG X.SU.BE X.AR.UY X.BR.PL X.IT.FR X.MA.WG X.Eng.PY X.DK.ES X.BR.FR X.WG.MX X.ES.BE X.AR.Eng X.AR.BE X.FR.WG X.FR.BE X.AR.WG
1990 A.IT.AT.10 A.US.CS.15 A.IT.US.10 A.AT.CS.01 A.IT.CS.20 A.AT.US.21 B.AR.CM.01 B.SU.RO.02 B.AR.SU.20 B.CM.RO.21 B.AR.RO.11 B.CM.SU.04 C.BR.SE.21 C.CR.Sco.10 C.BR.CR.10 C.SE.Sco.12 C.BR.Sco.10 C.SE.CR.12 D.AE.CO.02 D.WG.YU.41 D.YU.CO.10 D.WG.AE.51 D.WG.CO.11 D.YU.AE.41 E.BE.KR.20 E.UY.ES.00 E.BE.UY.31 E.KR.ES.13 E.BE.ES.12 E.KR.UY.01 F.Eng.IE.11 F.NL.EG.11 F.Eng.NL.00 F.IE.EG.00 F.Eng.EG.10 F.IE.NL.11 X.CM.CO X.CS.CR X.BR.AR X.WG.NL X.IE.RO X.IT.UY X.ES.YU X.Eng.BE X.YU.AR X.IT.IE X.WG.CS X.Eng.CM X.IT.AR X.WG.Eng X.IT.Eng X.WG.AR
1994 A.US.CH.11 A.CO.RO.13 A.RO.CH.14 A.US.CO.21 A.US.RO.01 A.CH.CO.02 B.CM.SE.22 B.BR.RU.20 B.BR.CM.30 B.SE.RU.31 B.RU.CM.61 B.BR.SE.11 C.DE.BO.10 C.ES.KR.22 C.DE.ES.11 C.KR.BO.00 C.BO.ES.13 C.DE.KR.32 D.AR.GR.40 D.NG.BG.30 D.AR.NG.21 D.GR.BG.04 D.GR.NG.02 D.AR.BG.02 E.IT.IE.01 E.NO.MX.10 E.IT.NO.10 E.MX.IE.21 E.IE.NO.00 E.IT.MX.11 F.BE.MA.10 F.NL.SA.21 F.BE.NL.10 F.SA.MA.21 F.MA.NL.12 F.BE.SA.01 X.DE.BE X.ES.CH X.SA.SE X.RO.AR X.NL.IE X.BR.US X.NG.IT X.MX.BG X.IT.ES X.NL.BR X.BG.DE X.RO.SE X.BG.IT X.SE.BR X.SE.BG X.BR.IT
1998 A.BR.Sco.21 A.MA.NO.22 A.Sco.NO.11 A.BR.MA.30 A.Sco.MA.03 A.BR.NO.12 B.CM.AT.11 B.IT.CL.22 B.CL.AT.11 B.IT.CM.30 B.IT.AT.21 B.CL.CM.11 C.SA.DK.01 C.FR.ZA.30 C.FR.SA.40 C.ZA.DK.11 C.FR.DK.21 C.ZA.SA.22 D.PY.BG.00 D.ES.NG.23 D.NG.BG.10 D.ES.PY.00 D.ES.BG.61 D.NG.PY.13 E.NL.BE.00 E.KR.MX.13 E.NL.KR.50 E.BE.MX.22 E.BE.KR.11 E.NL.MX.22 F.YU.IR.10 F.DE.US.20 F.DE.YU.22 F.US.IR.12 F.DE.IR.20 F.US.YU.01 G.RO.CO.10 G.Eng.TN.20 G.CO.TN.10 G.RO.Eng.21 G.RO.TN.11 G.CO.Eng.02 H.JM.HR.13 H.AR.JP.10 H.JP.HR.01 H.AR.JM.50 H.JP.JM.12 H.AR.HR.10 X.BR.CL X.IT.NO X.NG.DK X.FR.PY X.DE.MX X.NL.YU X.AR.Eng X.RO.HR X.IT.FR X.BR.DK X.DE.HR X.NL.AR X.BR.NL X.FR.HR X.NL.HR X.BR.FR
2002 A.FR.SN.01 A.UY.DK.12 A.FR.UY.00 A.DK.SN.11 A.DK.FR.20 A.SN.UY.33 B.PY.ZA.22 B.ES.SI.31 B.ES.PY.31 B.ZA.SI.10 B.ZA.ES.23 B.SI.PY.13 C.BR.TR.21 C.CN.CR.02 C.BR.CN.40 C.CR.TR.11 C.CR.BR.25 C.TR.CN.30 D.KR.PL.20 D.US.PT.32 D.KR.US.11 D.PT.PL.40 D.PT.KR.01 D.PL.US.31 E.IE.CM.11 E.DE.SA.80 E.DE.IE.11 E.CM.SA.10 E.CM.DE.02 E.SA.IE.03 F.Eng.SE.11 F.AR.NG.10 F.SE.NG.21 F.AR.Eng.01 F.SE.AR.11 F.NG.Eng.00 G.HR.MX.01 G.IT.EC.20 G.IT.HR.12 G.MX.EC.21 G.MX.IT.11 G.EC.HR.10 H.JP.BE.22 H.RU.TN.20 H.JP.RU.10 H.TN.BE.11 H.TN.JP.02 H.BE.RU.32 X.DE.PY X.DK.Eng X.SE.SN X.ES.IE X.MX.US X.BR.BE X.JP.TR X.KR.IT X.Eng.BR X.DE.US X.ES.KR X.SN.TR X.DE.KR X.BR.TR X.KR.TR X.DE.BR
2006 A.DE.CR.42 A.PL.EC.02 A.DE.PL.10 A.EC.CR.30 A.EC.DE.03 A.CR.PL.12 B.Eng.PY.10 B.TT.SE.00 B.Eng.TT.20 B.SE.PY.10 B.SE.Eng.22 B.PY.TT.20 C.AR.CI.21 C.SCG.NL.01 C.AR.SCG.60 C.NL.CI.21 C.NL.AR.00 C.CI.SCG.32 D.MX.IR.31 D.AO.PT.01 D.MX.AO.00 D.PT.IR.20 D.PT.MX.21 D.IR.AO.11 E.IT.GH.20 E.US.CZ.03 E.IT.US.11 E.CZ.GH.02 E.CZ.IT.02 E.GH.US.21 F.BR.HR.10 F.AU.JP.31 F.BR.AU.20 F.JP.HR.00 F.JP.BR.14 F.HR.AU.22 G.FR.CH.00 G.KR.TG.21 G.FR.KR.11 G.TG.CH.02 G.TG.FR.02 G.CH.KR.20 H.ES.UA.40 H.TN.SA.22 H.ES.TN.31 H.SA.UA.04 H.SA.ES.01 H.UA.TN.10 X.DE.SE X.AR.MX X.Eng.EC X.PT.NL X.IT.AU X.CH.UA X.BR.GH X.ES.FR X.DE.AR X.IT.UA X.Eng.PT X.BR.FR X.DE.IT X.PT.FR X.DE.PT X.IT.FR
2010 A.ZA.MX.11 A.UY.FR.00 A.ZA.UY.03 A.FR.MX.02 A.MX.UY.01 A.FR.ZA.12 B.KR.GR.20 B.AR.NG.10 B.AR.KR.41 B.GR.NG.21 B.NG.KR.22 B.GR.AR.02 C.Eng.US.11 C.DZ.SI.01 C.SI.US.22 C.Eng.DZ.00 C.US.DZ.10 C.SI.Eng.01 D.RS.GH.01 D.DE.AU.40 D.DE.RS.01 D.GH.AU.11 D.AU.RS.21 D.GH.DE.01 E.NL.DK.20 E.JP.CM.10 E.NL.JP.10 E.CM.DK.12 E.DK.JP.13 E.CM.NL.12 F.IT.PY.11 F.NZ.SK.11 F.SK.PY.02 F.IT.NZ.11 F.SK.IT.32 F.PY.NZ.00 G.CI.PT.00 G.BR.KP.21 G.BR.CI.31 G.PT.KP.70 G.PT.BR.00 G.KP.CI.03 H.HN.CL.01 H.ES.CH.01 H.CL.CH.10 H.ES.HN.20 H.CL.ES.12 H.CH.HN.00 X.UY.KR X.US.GH X.DE.Eng X.AR.MX X.NL.SK X.BR.CL X.PY.JP X.ES.PT X.NL.BR X.UY.GH X.AR.DE X.PY.ES X.UY.NL X.DE.ES X.UY.DE X.NL.ES
2014 A.BR.HR.31 A.MX.CM.10 A.BR.MX.00 A.CM.HR.04 A.CM.BR.14 A.HR.MX.13 B.ES.NL.15 B.CL.AU.31 B.AU.NL.23 B.ES.CL.02 B.AU.ES.03 B.NL.CL.20 C.CO.GR.30 C.CI.JP.21 C.CO.CI.21 C.JP.GR.00 C.JP.CO.14 C.GR.CI.21 D.UY.CR.13 D.Eng.IT.12 D.UY.Eng.21 D.IT.CR.01 D.IT.UY.01 D.CR.Eng.00 E.CH.EC.21 E.FR.HN.30 E.CH.FR.25 E.HN.EC.12 E.HN.CH.03 E.EC.FR.00 F.AR.BA.21 F.IR.NG.00 F.AR.IR.10 F.NG.BA.10 F.NG.AR.23 F.BA.IR.31 G.DE.PT.40 G.GH.US.12 G.DE.GH.22 G.US.PT.22 G.US.DE.01 G.PT.GH.21 H.BE.DZ.21 H.RU.KR.11 H.BE.RU.10 H.KR.DZ.24 H.KR.BE.01 H.DZ.RU.11 X.BR.CL X.CO.UY X.NL.MX X.CR.GR X.FR.NG X.DE.DZ X.AR.CH X.BE.US X.FR.DE X.BR.CO X.AR.BE X.NL.CR X.BR.DE X.NL.AR X.BR.NL X.DE.AR
2018 A.RU.SA.50 A.EG.UY.01 A.RU.EG.31 A.UY.SA.10 A.UY.RU.30 A.SA.EG.21 B.MA.IR.01 B.PT.ES.33 B.PT.MA.10 B.IR.ES.01 B.IR.PT.11 B.ES.MA.22 C.FR.AU.21 C.PE.DK.01 C.DK.AU.11 C.FR.PE.10 C.DK.FR.00 C.AU.PE.02 D.AR.IS.11 D.HR.NG.20 D.AR.HR.03 D.NG.IS.20 D.NG.AR.12 D.IS.HR.12 E.CR.RS.01 E.BR.CH.11 E.BR.CR.20 E.RS.CH.12 E.RS.BR.02 E.CH.CR.22 F.DE.MX.01 F.SE.KR.10 F.KR.MX.12 F.DE.SE.21 F.KR.DE.20 F.MX.SE.03 G.BE.PA.30 G.TN.Eng.12 G.BE.TN.52 G.Eng.PA.61 G.Eng.BE.01 G.PA.TN.12 H.CO.JP.12 H.PL.SN.12 H.JP.SN.22 H.PL.CO.03 H.JP.PL.01 H.SN.CO.01 X.FR.AR X.UY.PT X.ES.RU X.HR.DK X.BR.MX X.BE.JP X.SE.CH X.CO.Eng X.UY.FR X.BR.BE X.SE.Eng X.RU.HR X.FR.BE X.HR.Eng X.BE.Eng X.FR.HR
2022 A.QA.EC.02 A.SN.NL.02 A.QA.SN.13 A.NL.EC.11 A.EC.SN.12 A.NL.QA.20 B.Eng.IR.62 B.US.Wal.11 B.Wal.IR.02 B.Eng.US.00 B.Wal.Eng.03 B.IR.US.01 C.AR.SA.12 C.MX.PL.00 C.PL.SA.20 C.AR.MX.20 C.PL.AR.02 C.SA.MX.12 D.DK.TN.00 D.FR.AU.41 D.TN.AU.01 D.FR.DK.21 D.AU.DK.10 D.TN.FR.10 E.DE.JP.12 E.ES.CR.70 E.JP.CR.01 E.ES.DE.11 E.JP.ES.21 E.CR.DE.24 F.MA.HR.00 F.BE.CA.10 F.BE.MA.02 F.HR.CA.41 F.HR.BE.00 F.CA.MA.12 G.CH.CM.10 G.BR.RS.20 G.CM.RS.33 G.BR.CH.10 G.RS.CH.23 G.CM.BR.10 H.UY.KR.00 H.PT.GH.32 H.KR.GH.23 H.PT.UY.20 H.GH.UY.02 H.KR.PT.21 X.NL.US X.AR.AU X.FR.PL X.Eng.SN X.JP.HR X.BR.KR X.MA.ES X.PT.CH X.HR.BR X.NL.AR X.MA.PT X.Eng.FR X.AR.HR X.FR.MA X.HR.MA X.AR.FR
`.trim().split("\n");

const locales = "en zh es fr pt de ja ko ru ar id".split(" ");
const regions = locales.map(lang => new Intl.DisplayNames(lang, { type: "region" }));
const historical = {
  Eng: "England|英格兰|Inglaterra|Angleterre|Inglaterra|England|イングランド|잉글랜드|Англия|إنجلترا|Inggris",
  Wal: "Wales|威尔士|Gales|Pays de Galles|País de Gales|Wales|ウェールズ|웨일스|Уэльс|ويلز|Wales",
  Sco: "Scotland|苏格兰|Escocia|Écosse|Escócia|Schottland|スコットランド|스코틀랜드|Шотландия|اسكتلندا|Skotlandia",
  NIr: "Northern Ireland|北爱尔兰|Irlanda del Norte|Irlande du Nord|Irlanda do Norte|Nordirland|北アイルランド|북아일랜드|Северная Ирландия|أيرلندا الشمالية|Irlandia Utara",
  SCG: "Serbia and Montenegro|塞尔维亚和黑山/塞黑|Serbia y Montenegro|Serbie-et-Monténégro|Sérvia e Montenegro|Serbien und Montenegro|セルビア・モンテネグロ|세르비아 몬테네그로|Сербия и Черногория|صربيا والجبل الأسود|Serbia dan Montenegro",
  WG: "West Germany/FRG|西德/联邦德国|Alemania Occidental/RFA|Allemagne de l’Ouest/RFA|Alemanha Ocidental|Westdeutschland/BRD|西ドイツ|서독|ФРГ/Западная Германия|ألمانيا الغربية|Jerman Barat",
  SU: "Soviet Union/USSR|苏联|Unión Soviética/URSS|Union soviétique/URSS|União Soviética/URSS|Sowjetunion/UdSSR|ソ連/ソビエト連邦|소련|СССР/Советский Союз|الاتحاد السوفيتي|Uni Soviet",
  CS: "Czechoslovakia|捷克斯洛伐克|Checoslovaquia|Tchécoslovaquie|Tchecoslováquia|Tschechoslowakei|チェコスロバキア|체코슬로바키아|Чехословакия|تشيكوسلوفاكيا|Cekoslowakia",
  YU: "Yugoslavia|南斯拉夫|Yugoslavia|Yougoslavie|Iugoslávia|Jugoslawien|ユーゴスラビア|유고슬라비아|Югославия|يوغوسلافيا|Yugoslavia",
};
const aliases = {
  US: "USA/US/United States of America|美利坚合众国|EEUU|É.-U.|EUA|Amerika|アメリカ/米国||США|أمريكا|AS",
  GB: "UK/Great Britain|联合王国||||Großbritannien|英国||Соединённое Королевство|بريطانيا|Britania Raya",
  CD: "Democratic Republic of the Congo/DR Congo/DRC|刚果民主共和国|RDC|RDC/République démocratique du Congo|República Democrática do Congo|DR Kongo|コンゴ民主共和国|콩고 민주 공화국|ДР Конго|جمهورية الكونغو الديمقراطية|Republik Demokratik Kongo",
  CG: "Republic of the Congo|刚果共和国|República del Congo|République du Congo||Republik Kongo|コンゴ共和国|콩고 공화국|Республика Конго|جمهورية الكونغو|Republik Kongo",
  AE: "UAE|阿拉伯联合酋长国|EAU|EAU||VAE|||ОАЭ|الإمارات|UEA",
  KR: "Republic of Korea|大韩民国||||||한국|Республика Корея",
  KP: "DPRK|北朝鲜",
  CZ: "Czech Republic|捷克共和国|República Checa|République tchèque|República Tcheca|Tschechische Republik",
  TR: "Turkey|||||||터키",
  MM: "Myanmar/Burma||Myanmar/Birmania|Myanmar/Birmanie|Mianmar/Birmânia||ミャンマー/ビルマ||Мьянма/Бирма|ميانمار/بورما|Myanmar/Burma",
  CI: "Ivory Coast|象牙海岸|Costa de Marfil||Costa do Marfim",
  CV: "Cabo Verde", IE: "Republic of Ireland", NL: "Holland", VN: "Viet Nam",
  TL: "East Timor", SZ: "Swaziland", TZ: "United Republic of Tanzania",
  FM: "Federated States of Micronesia", LA: "Lao PDR", BA: "Bosnia and Herzegovina/Bosnia|波斯尼亚和黑塞哥维那",
};
function names(code) {
  if (historical[code]) return historical[code].split("|");
  return regions.map((dn, i) => {
    const label = code === "MM" && !i ? "Myanmar" : dn.of(code);
    const choices = [label, aliases[code]?.split("|")[i], label.replace(/\s*\(.*\)$/, "")];
    if (!i) choices.push(label.replaceAll("&", "and").replace(/^St\. /, "Saint "));
    return [...new Set(choices.filter(Boolean).flatMap(s => s.split("/")))].join("/");
  });
}
const labels = {
  knockout: "knockout stage, including third place|淘汰赛（含季军赛）|eliminatorias, incluido el tercer puesto|phase finale à élimination directe, petite finale incluse|mata-mata, incluindo o terceiro lugar|K.-o.-Runde inkl. Spiel um Platz drei|決勝トーナメント（3位決定戦を含む）|결선 토너먼트(3위 결정전 포함)|плей-офф, включая матч за третье место|الأدوار الإقصائية بما فيها مباراة المركز الثالث|fase gugur termasuk perebutan tempat ketiga",
  landlocked: "landlocked|内陆国|sin litoral|sans littoral|sem litoral|Binnenstaat|内陸国|내륙국|без выхода к океану|دولة حبيسة|negara terkurung daratan",
  member: "Name a UN member state|说出一个联合国会员国|Nombra un Estado miembro de la ONU|Citez un État membre de l’ONU|Cite um Estado-membro da ONU|Nenne einen UN-Mitgliedstaat|国連加盟国を1つ答えてください|유엔 회원국 하나를 쓰세요|Назовите государство — член ООН|اذكر دولة عضوا في الأمم المتحدة|Sebutkan satu negara anggota PBB",
  border: "land neighbour of|与以下国家陆地接壤|frontera terrestre con|frontière terrestre avec|fronteira terrestre com|Landgrenze mit|陸上で国境を接する相手|육상 국경을 맞댄 상대국|общая сухопутная граница со страной|حدود برية مع|berbatasan darat dengan",
  join: "UN admission year|联合国列出的入会年份|año de admisión según la ONU|année d’admission selon l’ONU|ano de admissão segundo a ONU|Aufnahmejahr laut UN|国連記載の加盟年|유엔 기록상 가입 연도|год приёма по данным ООН|سنة القبول حسب الأمم المتحدة|tahun masuk menurut PBB",
  decade: "UN admission decade|联合国记录的入会年代|década de admisión según la ONU|décennie d’admission selon l’ONU|década de admissão segundo a ONU|Aufnahmejahrzehnt laut UN|国連記載の加盟時期|유엔 기록상 가입 시기|период приёма по данным ООН|فترة القبول حسب الأمم المتحدة|periode masuk menurut PBB",
  start: "English name starts with|英文国名以此字母开头|nombre inglés que empieza por|initiale du nom anglais|inicial do nome em inglês|Anfangsbuchstabe auf Englisch|英語名の頭文字|영문 국명 첫 글자|первая буква английского названия|أول حرف من الاسم بالإنجليزية|huruf awal nama Inggris",
  end: "English name ends in|英文国名以此结尾|nombre inglés terminado en|fin du nom anglais|final do nome em inglês|Endung auf Englisch|英語名の末尾|영문 국명 끝부분|конец английского названия|نهاية الاسم بالإنجليزية|akhiran nama Inggris",
  iso: "ISO alpha-3 code starts with|ISO 三字母代码首字母|inicial del código ISO alfa-3|initiale du code ISO alpha-3|inicial do código ISO alfa-3|Anfang des ISO-Alpha-3-Codes|ISO 3文字コードの頭文字|ISO 3자리 영문 코드 첫 글자|первая буква кода ISO альфа-3|أول حرف من رمز ISO الثلاثي|awal kode ISO alfa-3",
  suffix: "ISO alpha-3 code ends in|ISO 三字母代码末字母|última letra del código ISO alfa-3|dernière lettre du code ISO alpha-3|última letra do código ISO alfa-3|Endbuchstabe des ISO-Alpha-3-Codes|ISO 3文字コードの末尾|ISO 3자리 영문 코드 끝 글자|последняя буква кода ISO альфа-3|آخر حرف من رمز ISO الثلاثي|akhir kode ISO alfa-3",
  cup: "Men’s World Cup · Name a team|男足世界杯 · 说出一支球队|Mundial masculino de fútbol · Nombra una selección|Coupe du monde masculine de football · Citez une équipe|Copa do Mundo masculina de futebol · Cite uma seleção|Fußball-WM der Männer · Nenne ein Team|男子サッカーW杯 · 1チーム答えてください|남자 축구 월드컵 · 한 팀을 쓰세요|ЧМ по футболу среди мужчин · Назовите команду|كأس العالم لكرة القدم للرجال · اذكر منتخبا|Piala Dunia sepak bola putra · Sebutkan satu tim",
  group: "Group|小组|Grupo|Groupe|Grupo|Gruppe|グループ|조|Группа|المجموعة|Grup",
  last16: "Round of 16|十六强|Octavos de final|Huitièmes de finale|Oitavas de final|Achtelfinale|ベスト16|16강|1/8 финала|دور الـ16|Babak 16 besar",
  quarter: "Quarterfinals|八强|Cuartos de final|Quarts de finale|Quartas de final|Viertelfinale|準々決勝|8강|Четвертьфинал|ربع النهائي|Perempat final",
  semi: "Semifinals|四强|Semifinales|Demi-finales|Semifinais|Halbfinale|準決勝|4강|Полуфинал|نصف النهائي|Semifinal",
  faced: "played against|曾交手的对手为|se enfrentó a|a affronté|enfrentou|Gegner von|対戦相手|상대 팀|соперник команды|واجه منتخب|melawan",
  wins: "won all three group games|小组赛三战全胜|ganó los tres partidos del grupo|a gagné ses trois matchs de groupe|venceu os três jogos do grupo|drei Siege in der Gruppe|グループ全勝|조별 리그 전승|три победы в группе|فاز بكل مباريات المجموعة|menang di ketiga laga grup",
  unbeaten: "unbeaten in the group stage|小组赛不败|invicta en la fase de grupos|invaincue en poule|invicta na fase de grupos|ungeschlagen in der Gruppe|グループ無敗|조별 리그 무패|без поражений в группе|لم يخسر في دور المجموعات|tak terkalahkan di fase grup",
  winless: "no group-stage wins|小组赛未尝胜绩|sin victorias en la fase de grupos|aucune victoire en poule|sem vitórias na fase de grupos|ohne Sieg in der Gruppe|グループ未勝利|조별 리그 무승|без побед в группе|لم يفز في دور المجموعات|tanpa kemenangan di fase grup",
  goals: "at least 5 group-stage goals|小组赛至少进5球|al menos 5 goles en la fase de grupos|au moins 5 buts en poule|pelo menos 5 gols na fase de grupos|mindestens 5 Tore in der Gruppe|グループで5得点以上|조별 리그 5득점 이상|минимум 5 голов в группе|سجل 5 أهداف على الأقل في دور المجموعات|minimal 5 gol di fase grup",
};

export function* atlas() {
  const seen = new Set();
  const book = new Map();
  const get = code => {
    if (!book.has(code)) book.set(code, names(code));
    return book.get(code);
  };
  function* add(kind, key, codes, ...parts) {
    const unique = [...new Set(codes)];
    const signature = unique.slice().sort().join("-");
    if (unique.length < 3 || seen.has(signature)) return;
    seen.add(signature);
    const sport = parts.includes("cup");
    const prompts = locales.map((_, i) => parts.map(p =>
      Array.isArray(p) ? p[i].split("/")[0] : labels[p]?.split("|")[i] ?? p
    ).join(" · "));
    const last = parts.at(-1);
    const name = Array.isArray(last) ? last[1].split("/")[0] : last;
    const region = parts.find(Array.isArray)?.[1].split("/")[0];
    const year = parts[0], member = "说出一个联合国会员国", cup = year + " 年男足世界杯";
    const zh = {
      landlocked: "说出一个没有海岸线的联合国会员国。",
      border: "哪个联合国会员国和" + name + "有陆地边界？说出一个。",
      join: member + "，其入会年份是 " + name + " 年。",
      decade: member + "，其入会年份在 " + name + " 年之间。",
      region: "按联合国地理分区，" + region + "有哪些联合国会员国？写一个。",
      inland: "按联合国地理分区，" + region + "有哪些内陆国家？写一个联合国会员国。",
      "regional-join": "按联合国地理分区，" + region + "有哪些国家在 " + name + " 年加入联合国？写一个。",
      initial: "在" + region + "，哪个联合国会员国的英文名以 " + name + " 开头？（按 CLDR）",
      start: member + "，英文名以 " + name + " 开头（按 CLDR）。",
      end: member + "，英文名以 " + name + " 结尾（按 CLDR）。",
      iso: member + "，其 ISO 三字母代码以 " + name + " 开头。",
      suffix: member + "，其 ISO 三字母代码以 " + name + " 结尾。",
      group: cup + "，哪支球队分在 " + name + " 组？",
      faced: cup + "上，哪支球队和" + name + "交过手？",
      rivals: cup + "期间，哪支球队和" + name + "交过手？",
      playoff: cup + "期间，哪支球队在淘汰赛（含季军赛）对阵过" + name + "？",
    };
    prompts[1] = zh[kind] ?? (cup + "上，哪支球队" +
      (["last16","quarter","semi"].includes(kind) ? "打进了" : "在") + labels[kind].split("|")[1] + "？");
    yield {
      id: ("atlas-" + kind + "-" + key).toLowerCase(), family: "atlas-" + kind,
      category: sport ? "SPORT" : "GEOGRAPHY", prompts, rows: unique.map(get),
    };
  }
  const select = fn => members.filter(fn).map(m => m[1]);
  const inland = "AF AD AM AT AZ BY BT BO BW BF BI CF TD CZ SZ ET HU KZ KG LA LS LI LU MW ML MD MN NP NE MK PY RW SM RS SK SS CH TJ TM UG UZ ZM ZW".split(" ");
  yield* add("landlocked", "world", inland, "member", "landlocked");
  const excluded = "IN PK CN AF RS AL MK ME SY IL JO MA DZ MR SD EG UA RU".split(" ");
  for (const [,code,,,,adjacent] of members) {
    if (!excluded.includes(code))
      yield* add("border", code, adjacent.match(/../g) || [], "member", "border", get(code));
  }
  for (const y of new Set(members.map(m => m[4]))) {
    yield* add("join", y, select(m => m[4] === y), "member", "join", y);
  }
  for (let y = 1940; y <= 2000; y += 10)
    yield* add("decade", y, select(m => +m[4] >= y && +m[4] < y + 10), "member", "decade", y + "–" + (y + 9));
  for (const region of new Set(members.flatMap(m => m.slice(2,4)))) {
    const countries = members.filter(m => m.slice(2,4).includes(region));
    const scope = ["UN M49", get(region)];
    yield* add("region", region, countries.map(m => m[1]), "member", ...scope);
    yield* add("inland",region,countries.filter(m => inland.includes(m[1])).map(m => m[1]),"member","landlocked",...scope);
    for (const y of [1945,1960,1992])
      yield* add("regional-join", region+"-"+y, countries.filter(m => +m[4] === y).map(m => m[1]), "member", ...scope, "join", y);
  }
  const spelling = code => [get(code)[0].split("/")[0].replace(" (Burma)", "")].map(s =>
    s.normalize("NFD").replace(/[^A-Za-z]/g,"").toUpperCase());
  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    for (const region of ["002","019","142","150","009"]) {
      const codes = select(m => m[2] === region && spelling(m[1]).some(n => n.startsWith(letter)));
      yield* add("initial",region+"-"+letter,codes,"member","UN M49",get(region),"CLDR","start",letter);
    }
    yield* add("start", letter, select(m => spelling(m[1]).some(n => n.startsWith(letter))), "member","CLDR","start",letter);
    yield* add("end", letter, select(m => spelling(m[1]).some(n => n.endsWith(letter))), "member","CLDR","end",letter);
    yield* add("iso", letter, select(m => m[0][0] === letter), "member","iso",letter);
    yield* add("suffix", letter, select(m => m[0][2] === letter), "member","suffix",letter);
  }
  const opponents = new Map(), playoff = new Map();
  for (const line of finals) {
    const [year,...fixtures] = line.split(" ");
    const games = fixtures.map(game => game.split("."));
    const teams = matches => matches.flatMap(g => g.slice(1,3));
    const knockout = games.filter(g => g[0] === "X");
    const groups = games.filter(g => g[0] !== "X");
    for (const letter of new Set(groups.map(g => g[0])))
      yield* add("group",year+"-"+letter,teams(groups.filter(g => g[0] === letter)),year,"cup","group",letter);
    for (const [round,start] of [["last16",0],["quarter",8],["semi",12]])
      yield* add(round,year,teams(knockout.slice(start)),year,"cup",round);
    const stats = [];
    for (const team of new Set(teams(games))) {
      const rival = games.filter(g => g[1] === team || g[2] === team).map(g => g[1] === team ? g[2] : g[1]);
      if (!playoff.has(team)) playoff.set(team, []);
      for (const [,a,b] of knockout)
        if (team === a || team === b) playoff.get(team).push(team === a ? b : a);
      if (!opponents.has(team)) opponents.set(team, []);
      opponents.get(team).push(...rival);
      if (rival.length >= 4)
        yield* add("faced", year+"-"+team, rival, year,"cup","faced",get(team));
      let wins = 0, losses = 0, goals = 0;
      for (const [,a,b,score] of groups) {
        if (a !== team && b !== team) continue;
        const i = a === team ? 0 : 1;
        goals += +score[i];
        if (score[i] > score[1-i]) wins++;
        if (score[i] < score[1-i]) losses++;
      }
      stats.push({team,wins,losses,goals});
    }
    for (const [key,condition] of Object.entries({
      wins: s => s.wins === 3, unbeaten: s => !s.losses, winless: s => !s.wins, goals: s => s.goals >= 5,
    })) yield* add(key,year,stats.filter(condition).map(s => s.team),year,"cup",key);
  }
  for (const [team,rivals] of opponents) {
    yield* add("playoff", team, playoff.get(team), "1986–2022","cup","knockout","faced",get(team));
    if (rivals.length > 4)
      yield* add("rivals", team, rivals, "1986–2022","cup","faced",get(team));
  }
}
