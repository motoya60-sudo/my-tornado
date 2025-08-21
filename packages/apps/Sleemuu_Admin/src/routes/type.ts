// TODO: lazy importをやめるならcomponentの型定義（前者）を削除
export interface Route {
    path?:        string
    component:    React.LazyExoticComponent<React.ComponentType<any>> | React.ComponentType<any>
    isProtected?: boolean
    index?:       boolean
    children?:    Route[]
}