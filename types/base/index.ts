export enum CalendarType {
  工作日 = 1,
  双休日,
  节假日,
  调工作日
}

export interface CalendarItem {
    year: string
    month: string
    day: string
    date: string
    // /** 日期类型，1-工作日，2-双休日，3-节假日，4-调工作日 */
    type: CalendarType 
    note: string
}

export type CalendarWithId = CalendarItem & { id: string }

export interface CalendarParams {
    date?: string
    type?: number
    month?: string
    year?: string
}

export interface SetCalendarParams {
    calendarList: CalendarItem[]
}

export interface SetCalendarResponse {
    list: string[];
}