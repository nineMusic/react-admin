import { FormInstance } from "antd";
import { ColumnsType, ColumnType } from "antd/es/table";
import type { BasicStatus, PermissionType } from "./enum";

export interface HeightInfo {
    search?: number;
    table?: number;
    page?: number;
}

export type SearchItemType = 'input' | 'date' |  'select' | 'daterange' | 'selectSwap'
export type PanelMode = 'time' | 'date' | 'week' | 'month' | 'quarter' | 'year' | 'decade';

export interface SearchItemInput {
    placeholder?: string;
}

export interface SearchItemDate {
    dataType: PanelMode;
    placeholder?: string;
    format?: string;
    minDate?: string;
    maxDate?: string;
}

export interface SearchItemDaterange extends Omit<SearchItemDate, 'placeholder'> {
    maximumDate?: number;
    fieldList: [string,string];
    placeholder?: [string,string];  // 覆盖父接口的 placeholder 类型为 string[]
}

export interface SearchItemSelectListItem {
    id: string;
    label: string;
    value: string | number;
}

type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<T, Exclude<keyof T, Keys>> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];

export interface RemoteSelectOption<T> {
  // 自定义查询函数，支持返回 Promise<T[]>
  queryFn: () => Promise<T>
  // 可选：对返回值的转换函数
  transform?: (res: T) => { label: string; value: string | number }[]
}

interface SearchItemSelectBaseRaw<T = any> {
  paramUrl?: string;
  list?: SearchItemSelectListItem[];
  maxCount?: number;
  mode?:'multiple';
  remote?:RemoteSelectOption<T>
}

// 确保 paramUrl 和 list 至少存在一个
type SearchItemSelectBase = RequireAtLeastOne<SearchItemSelectBaseRaw, 'paramUrl' | 'list'>;

// 单字段选择器
export type SearchItemSelect = SearchItemSelectBase & {
  fieldList: string;
  placeholder?: string;
}

// 双字段交换选择器
export type SearchItemSelectSwap = SearchItemSelectBase & {
  fieldList: [string, string];
  placeholder?: [string, string];
}

export type SearchItemInfo = SearchItemInput | SearchItemDate | SearchItemDaterange | SearchItemSelect |SearchItemSelectSwap;

// 定义 SearchItem 类型，关联 inputType 和 info
export interface SearchItem<T extends SearchItemType> {
    name: string;
    field: string;
    inputType?: T;
    info?: T extends 'input' ? SearchItemInput :
          T extends 'date' ? SearchItemDate :
          T extends 'daterange' ? SearchItemDaterange :
          T extends 'select' ? SearchItemSelect :
          T extends 'selectSwap' ? SearchItemSelectSwap : never;
    // ✅ 新增：允许用户自定义渲染
    render?: (form: FormInstance<any>,wrapperClassName?: string) => React.ReactNode;
}

export type SearchTableColums<T = any> = Partial<ColumnType<T>> & {
  name:string
  field: keyof T | string
  width?:number
  render?: (value: any, record: T, index: number) => React.ReactNode;
}

// export interface SearchTableOperateItem {
//   name: string; // 按钮名称
//   row?: boolean; // 是否为行内按钮（默认 false，全局按钮）
//   component?: React.ComponentType<any>; // 弹出式表单组件（可选）
//   onOk?: (data: any) => Promise<any>; // 弹窗确认操作
//   onClick?: (row?: any) => void; // 普通点击逻辑（可用于弹确认框等）
//   condition?: string; // 行按钮显示条件：如 'row.status === "待处理"'
//   buttonProps?: Record<string, any>; // 额外传入给按钮的属性
// }
export interface SearchTableOperateItem {
  name: string;
  row?: boolean;
  component?: React.ComponentType<{
    onSubmit: (values: any) => Promise<void>;
    onCancel: () => void;
    loading?: boolean;
    initialValues?: any;
    info:any
  }>;
  btnType?: 'primary' | 'default' | 'link' | 'text' | 'dashed'; // 按钮类型
  onOk?: (data: any) => Promise<any>;
  onClick?: (row?: any) => void;
  condition?: string;
  navigateTo?: (record: any) => string; 
  buttonProps?: Record<string, any>;
  modalProps?: {
    title?: string;
    width?: number;
    destroyOnClose?: boolean;
  };
}

export interface SearchForm<T,R> {
    api:((params:T) => Promise<SearchListRespone<R>>);
    key:string;
    pageShow?:boolean;
    heightInfo?:HeightInfo;
    // isexcel?:boolean;
    searchList: SearchItem<SearchItemType>[];
    colums:SearchTableColums<R>[],
    operate?:SearchTableOperateItem[],
    rowKey?:keyof R | ((record:R) => React.Key);
    tabs?:{
      tabsfield: string;
      tabsList: {
        label: string;
        value: string;
      }[];
    }
}

export interface SearchListRespone<T = any> {
  list: T[]
  lastPage: boolean
  page: number
  pages: number
  size: number
  total: number
}



export interface UserToken {
	accessToken?: string;
	refreshToken?: string;
	expiredAt?: number; // 过期时间 毫秒
}

// export interface UserInfo {
// 	id: string;
// 	email: string;
// 	username: string;
// 	password?: string;
// 	avatar?: string;
// 	role?: Role;
// 	status?: BasicStatus;
// 	permissions?: Permission[];
// }

export interface Organization {
	id: string;
	name: string;
	status: "enable" | "disable";
	desc?: string;
	order?: number;
	children?: Organization[];
}

export interface Permission {
	id: string;
	parentId: string;
	name: string;
	
	label: string;
	type: PermissionType;
	route: string;
	status?: BasicStatus;
	order?: number;
	icon?: string;
	component?: string;
	hide?: boolean;
	hideTab?: boolean;
	frameSrc?: URL;
	newFeature?: boolean;
	children?: Permission[];

	sequence?: number; // 用于排序
	hidden?: boolean; // 是否隐藏菜单
}

export interface Role {
	id: string;
	name: string;
	label: string;
	status: BasicStatus;
	order?: number;
	desc?: string;
	permission?: Permission[];
}


// test
export interface UserInfo {
	account: string;
	name:string
	id:string
	permissions?: Permission[];
	routeList?: Permission[];
}

// 修改支付密码
export interface ChangePayPasswordParams {
	// 支付密码
	pwdCode: string;
	// 确认新支付密码
	confirmPwdCode: string;
	// 验证码
	verifyCode: string;
}

// 全局table的companent 参数类型
export interface TableCompanentProps {
	onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
	initialValues?: any;
	loading?: boolean;
	info?: SearchTableOperateItem ; // 额外信息
}

export interface Result<T = any> {
	code: number;
	message: string;
	data?: T;
	error?: string;
}

export type RequestParams<T = any> = {
	page: number;
	pageSize: number;
  } & Partial<T>;
// export interface Result