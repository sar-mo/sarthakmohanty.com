import { google } from 'googleapis';

const GOOGLE_PRIVATE_KEY = import.meta.env.GOOGLE_PRIVATE_KEY
const GOOGLE_CLIENT_EMAIL = import.meta.env.GOOGLE_CLIENT_EMAIL;
const calendarId = "mail.sarthak.mohanty@gmail.com";
const SCOPES = 'https://www.googleapis.com/auth/calendar';
const calendar = google.calendar({version : "v3"});

const auth = new google.auth.JWT(
    GOOGLE_CLIENT_EMAIL,
    null as unknown as undefined,
    GOOGLE_PRIVATE_KEY,
    SCOPES,
);

export const getEvents = async (dateTimeStart: any, dateTimeEnd: any) => {
    try {
        const response = await calendar.events.list({
            auth: auth,
            calendarId: calendarId,
            timeMin: dateTimeStart,
            timeMax: dateTimeEnd,
            timeZone: 'America/New_York',
        });
        const items = response['data']['items'];
        return items;
    } catch (error) {
        console.log(`Error at getEvents --> ${error}`);
        return 0;
    }
}