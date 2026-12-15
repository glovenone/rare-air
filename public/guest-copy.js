import { language } from "./i18n.js";

// Pending balance, guest import guidance, unbound history warning, lost code.
const copy = {
  en: ["Sync pending", "Import guest flights into a passport to redeem points.", "Unimported flights may be lost if you sign out, clear cookies, close a private window or change devices.", "Recovery code not received. Add a passkey before signing out."],
  zh: ["待同步", "将游客记录导入护照，即可用积分兑换。", "退出登录、清除 Cookie、关闭无痕窗口或更换设备后，未导入的记录可能无法找回。", "未收到恢复码，请在退出前添加通行密钥。"],
  es: ["Sincronización pendiente", "Importa tus vuelos de invitado al pasaporte para canjear puntos.", "Puedes perder vuelos sin importar al cerrar sesión, borrar cookies, cerrar la ventana privada o cambiar de dispositivo.", "No se recibió el código de recuperación. Añade una llave de acceso antes de salir."],
  fr: ["Synchronisation en attente", "Importez vos vols invités dans un passeport pour échanger vos points.", "Les vols non importés peuvent être perdus en cas de déconnexion, de suppression des cookies, de fermeture de la fenêtre privée ou de changement d’appareil.", "Code de récupération non reçu. Ajoutez une clé d’accès avant de vous déconnecter."],
  pt: ["Sincronização pendente", "Importe voos de visitante para um passaporte para resgatar pontos.", "Voos não importados podem ser perdidos ao sair, limpar cookies, fechar a janela privada ou trocar de dispositivo.", "Código de recuperação não recebido. Adicione uma chave de acesso antes de sair."],
  de: ["Synchronisierung ausstehend", "Importiere Gastflüge in einen Pass, um Punkte einzulösen.", "Nicht importierte Flüge können beim Abmelden, Löschen von Cookies, Schließen des privaten Fensters oder Gerätewechsel verloren gehen.", "Kein Wiederherstellungscode erhalten. Füge vor dem Abmelden einen Passkey hinzu."],
  ja: ["同期待ち", "ゲストの記録をパスポートに取り込むとポイントを交換できます。", "ログアウト、Cookie の削除、プライベート画面の終了、機種変更により未取り込みの記録が失われる場合があります。", "復旧コードを受信できませんでした。ログアウト前にパスキーを追加してください。"],
  ko: ["동기화 대기 중", "게스트 기록을 여권으로 가져오면 포인트를 사용할 수 있습니다.", "로그아웃, 쿠키 삭제, 시크릿 창 닫기 또는 기기 변경 시 가져오지 않은 기록을 잃을 수 있습니다.", "복구 코드를 받지 못했습니다. 로그아웃 전에 패스키를 추가하세요."],
  ru: ["Ожидание синхронизации", "Импортируйте гостевые полёты в паспорт для обмена очков.", "При выходе, очистке файлов cookie, закрытии приватного окна или смене устройства можно потерять неимпортированные полёты.", "Код восстановления не получен. Перед выходом добавьте ключ доступа."],
  ar: ["بانتظار المزامنة", "استورد رحلات الضيف إلى جوازك لاستبدال النقاط.", "قد تفقد الرحلات غير المستوردة عند تسجيل الخروج أو مسح ملفات تعريف الارتباط أو إغلاق النافذة الخاصة أو تغيير الجهاز.", "لم يصل رمز الاسترداد. أضف مفتاح مرور قبل تسجيل الخروج."],
  id: ["Menunggu sinkronisasi", "Impor penerbangan tamu ke paspor untuk menukar poin.", "Penerbangan yang belum diimpor dapat hilang saat keluar, menghapus cookie, menutup jendela pribadi, atau berganti perangkat.", "Kode pemulihan tidak diterima. Tambahkan kunci sandi sebelum keluar."],
};

export function guestCopy() {
  const [pending, guidance, warning, missingCode] = copy[language()] || copy.en;
  return { pending, guidance, warning, missingCode };
}
