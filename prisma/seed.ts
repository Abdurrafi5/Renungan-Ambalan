import { PrismaClient } from "@prisma/client";
import { secureMySqlUrl } from "../lib/db/secure-url";

const prisma = new PrismaClient({ datasourceUrl: secureMySqlUrl() });

const members = [
  "Abdurrafi Firlan Putra",
  "Adellia Putri Maulani",
  "Alfira Ramadhani",
  "Amira Azhar",
  "Andini Purnama Sari",
  "Anggrayani Nur Aeni",
  "Asnaul Azkia",
  "Atsilah Sainaya Putri",
  "Aulia Amandasari Tri",
  "Bentang Inspirasi Prasojo",
  "Berliana Azzahra",
  "Cahya Gilang Permana",
  "Chairina Syahla",
  "Dellanova Aninndya",
  "Devina Kusdiyanti",
  "Dicky Candra Winata",
  "Dikha Kartika Putra",
  "Dwi Nafisha Abigail",
  "Fatimah Azzahra",
  "Franda Green Aurora",
  "Gibran Mahmud Al Munawar",
  "Gio Haikal Putra",
  "Haditya Putra Emawan",
  "Hafid Nur Aidin Sholeh",
  "Jesslin Wong",
  "Kenzie Muhammad Arkana",
  "Kalila Mahisa Aulia",
  "Khanza Calista Putri",
  "Lusi Oktaviani Hakim",
  "M Ardan Dwi Febrian",
  "M. Daffa Hafiezd Ramadhan",
  "Maurida Pebriani",
  "Moch Luthfy Naufal",
  "Muhammad Rafka",
  "Muhammad Arfan Maulana",
  "Muhammad Azka Awwadi",
  "Muhammad Dzaky Trisnadi",
  "Muhammad Nazhif Naifal",
  "Muhammad Soni Nururrohman",
  "Mulya Putri Nur Andita Dewi",
  "Nabil Abdul Aziz",
  "Park Su Jin",
  "Raden Ratu Triana Jeinitha",
  "Rafa Fauzan Kamil",
  "Raisya Adriana",
  "Rasya Dwi Febrian",
  "Salsa Billa",
  "Selly Zikra Zarfan",
  "Selva Pebriyani Putri",
  "Shafa Oktaviani",
  "Siti Eliana Maulida",
  "Siti Nur Deviyana Amiranti",
  "Siti Robiah Al Adawiyah",
  "Syahira Rezkita Putri",
  "Widie Pratiwi Utami",
  "Yazid Diansyah",
  "Yuni Nurani",
  "Zelita Nurzahwa",
] as const;

const jobdesks = [
  "Pradana",
  "Judat",
  "Juang",
  "Krani",
  "Jugit",
  "Humas",
  "Jurlat",
  "Kerohanian",
  "Pembinaan",
] as const;

async function main() {
  if (members.length !== 58 || new Set(members).size !== 58) {
    throw new Error("Data master anggota harus berisi tepat 58 nama unik.");
  }

  await prisma.member.createMany({ data: members.map((name) => ({ name })), skipDuplicates: true });
  await prisma.jobdesk.createMany({ data: jobdesks.map((name) => ({ name })), skipDuplicates: true });
  console.info(`Seed selesai: ${members.length} anggota dan ${jobdesks.length} jobdesk diperiksa.`);
}

main()
  .catch((error) => {
    console.error("Seed data gagal.", error instanceof Error ? error.message : "Kesalahan tidak diketahui.");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
