export function parseQuery(val1:any) {
    console.log('graphql_query_string_to_json start:', val1); //请修改参数, 请保留此输出, 便于bug追踪
    //此处加代码
    var graphql_query_string = val1;
    graphql_query_string = graphql_query_string.slice(graphql_query_string.indexOf('{'));

    graphql_query_string = "'data " + graphql_query_string;

    while (graphql_query_string.indexOf("(") > 0) {//如果存在小括号, 如查询参数, 排序, 则删除里面的内容
        var start_brackets = graphql_query_string.indexOf("(")
        var end_brackets = graphql_query_string.indexOf(")")
        graphql_query_string = graphql_query_string.slice(0, start_brackets) + graphql_query_string.slice(end_brackets + 1); //在搜索到的  前面 插入
    }


    while (graphql_query_string.indexOf("  ") > 0) {//多个空格 to  一个空格
        graphql_query_string = graphql_query_string.replace(/  /g, " ");
    }

    graphql_query_string = graphql_query_string.replace(/ {/g, "{");
    graphql_query_string = graphql_query_string.replace(/ }/g, "}");
    graphql_query_string = graphql_query_string.replace(/{ /g, "{");
    graphql_query_string = graphql_query_string.replace(/} /g, "}");

    for (var i = 0; i < graphql_query_string.length; i++) { // 大括号 } 前面是key字符串 则 前面加上
        if (graphql_query_string.slice(i, i + 1) == "}" && graphql_query_string.slice(i - 1, i) != "}") {
            graphql_query_string = graphql_query_string.slice(0, i) + "':''" + graphql_query_string.slice(i); //在搜索到的  前面 插入
            i = i + 4;
        }
    }

    for (var i = 0; i < graphql_query_string.length; i++) { // 大括号 } 后面是key字符串 则 后面加上
        if (graphql_query_string.slice(i, i + 1) == "}" && graphql_query_string.slice(i + 1, i + 2) != "}") {
            graphql_query_string = graphql_query_string.slice(0, i + 1) + "'" + graphql_query_string.slice(i + 1);//在搜索到的  后面   插入
            i = i + 1;
        }
    }
    graphql_query_string = graphql_query_string.replace(/{/g, "':{'");

    graphql_query_string = graphql_query_string.replace(/ /g, "':'','");

    graphql_query_string = graphql_query_string.replace(/}'/g, "},'");

    graphql_query_string = "{" + graphql_query_string.slice(0, -2) + "}"

    graphql_query_string = graphql_query_string.replace(/'/g, '"');


    console.log('graphql_query_string_to_json end:', graphql_query_string);//请修改参数, 请保留此输出, 便于bug追踪
    return graphql_query_string; //请修改返回参数
}

