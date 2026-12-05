export async function openPhoneApp(page,id,gesture='tap'){
 const target=page.locator('#phone-overlay [data-phone-app='+id+']');
 if(!await target.isVisible()){
  const search=page.locator('#phone-overlay [data-phone-search]');
  await search.fill(({gameSettings:'настройки игры',renovation:'ремонт',media:'медиатека',album:'фотоальбом',messages:'переписка',workSms:'рабочие смс',workMail:'рабочая почта',holidays:'праздники',hobbies:'хобби',events:'события',weekends:'наши планы',spa:'spa лагуна',barber:'bro',consoles:'игровые консоли',health:'добрый доктор',fitness:'pulse fitness',speakers:'умные колонки',home:'чистота дома',audio:'звук',feed:'лента',furnishing:'мебель и дом',delivery:'доставка',jobs:'подработки',calendar:'календарь',family:'семья',pets:'питомцы',education:'обучение и курсы',career:'работа и карьера',relationship:'мы вместе',profiles:'профили',autonomy:'жизнь и привычки',finance:'финансы',subscriptions:'подписки',internet:'интернет',utilities:'жкх',mobile:'мобильная связь'})[id]??id);
 }
 await target[gesture]();
}
