// 模块注册表：每条需求对应 src/modules/ 下一个独立模块文件。
// 新增模块：import 后【追加到数组末尾】，不修改、不删除已有条目。
import welcome from "./welcome.js";
import health from "./health.js";
import networkStatus from "./network-status.js";
import hostResourceTop5 from "./host-resource-top5.js";
import systemStatus from "./system-status.js";
import slowSql from "./slow-sql.js";

export const modules = [welcome, health, networkStatus, hostResourceTop5, systemStatus, slowSql];
