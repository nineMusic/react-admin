import apiClient from "~/api/apiClient";
import { SearchListRespone } from "#/utils";
// import { GetUserParams,GetUserResponse } from "#/api/back/appuser";
import {  CalendarParams,CalendarWithId,SetCalendarParams,SetCalendarResponse} from "#/base";


const moduleName = 'back/';

export enum BaseApi {
    searchCxdCalendar = 'walletManage/searchCxdCalendar',
    setCxdCalendar = 'walletManage/setCxdCalendar',
}

const searchCxdCalendar = (data:CalendarParams) =>
    apiClient.post<SearchListRespone<CalendarWithId>>({ url: `${moduleName}${BaseApi.searchCxdCalendar}`,data });

const setCxdCalendar = (data: SetCalendarParams) =>
    apiClient.post<SetCalendarResponse>({ url: `${moduleName}${BaseApi.setCxdCalendar}`, data });

export default {
    searchCxdCalendar,
    setCxdCalendar
}