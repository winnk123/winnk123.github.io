globalThis.ATLAS_GUIDES = [
  {
    "id": "gradient-training",
    "category": "dl",
    "track": "foundation",
    "title": "从一条直线，拆开一次模型训练",
    "subtitle": "数据、损失、梯度与参数更新",
    "lead": "训练网络的核心，可以在只有两个参数的模型中完整观察。我们用五个点，手算第一步梯度，再用 NumPy 把直线拟合出来。",
    "level": "入门",
    "prerequisites": "Python 数组、平均值、一元函数求导。",
    "objectives": [
      "把输入、目标、预测和误差对应到实际数组。",
      "手算一次梯度更新，理解学习率的作用。",
      "将同一流程对应到 PyTorch 的训练循环。"
    ],
    "sections": [
      {
        "title": "先把问题写成数据",
        "paragraphs": [
          "设输入 x 是一个标量，目标关系是 y = 2x + 1。取 x = [-2, -1, 0, 1, 2]，对应 y = [-3, -1, 1, 3, 5]。训练时，算法只读取这些数值；我们保留生成关系，用来检查最终学出的参数。",
          "选模型 ŷ = wx + b。w 控制斜率，b 控制截距。把五个输入放进同一个数组，就得到一个包含五个样本的 batch。此时 x、y、ŷ 的形状都是 (5,)。样本维度、特征维度和模型参数的含义，最好在运行前写在纸上。"
        ],
        "formula": "模型：ŷᵢ = w xᵢ + b\n损失：L = (1/N) Σᵢ (ŷᵢ − yᵢ)²"
      },
      {
        "title": "手算第一步，确定每个符号",
        "paragraphs": [
          "初始化 w = 0、b = 0，所有预测都是 0，误差 e = ŷ − y = [3, 1, -1, -3, -5]。平方误差的平均值是 9。对 w 求导时还要乘输入 x，这是链式法则在这里的作用；对 b 求导时内层导数是 1。",
          "计算得到 ∂L/∂w = -8，∂L/∂b = -2。学习率取 0.1，沿负梯度更新后 w = 0.8、b = 0.2。再次前向计算，损失下降到 3.52。这个数值是第一处检查点：若符号或平均方式不同，结果就会变化。"
        ],
        "formula": "∂L/∂w = (2/N) Σᵢ eᵢxᵢ\n∂L/∂b = (2/N) Σᵢ eᵢ\nw ← w − η ∂L/∂w；b ← b − η ∂L/∂b"
      },
      {
        "title": "运行完整的训练循环",
        "paragraphs": [
          "将下面代码保存为 Python 文件并运行。每一轮先计算预测与损失，再计算两项梯度，最后更新参数。打印的四列依次是迭代次数、损失、w 与 b。",
          "逐行对照手算结果：step 0 对应初始状态，step 1 对应第一次更新后的状态。到后面，w 和 b 分别接近 2 与 1；输出中的 0 是按六位小数显示的结果。"
        ],
        "code": "import numpy as np\n\nx = np.array([-2., -1., 0., 1., 2.])\ny = 2 * x + 1\nw, b = 0., 0.\nlearning_rate = 0.1\n\nfor step in range(201):\n    prediction = w * x + b\n    error = prediction - y\n    loss = np.mean(error ** 2)\n    if step in [0, 1, 10, 100, 200]:\n        print(step, round(loss, 6), round(w, 6), round(b, 6))\n    if step < 200:\n        dw = 2 * np.mean(error * x)\n        db = 2 * np.mean(error)\n        w -= learning_rate * dw\n        b -= learning_rate * db\n",
        "codeLanguage": "python",
        "expected": "0 9.0 0.0 0.0\n1 3.52 0.8 0.2\n10 0.011822 1.987907 0.892626\n100 0.0 2.0 1.0\n200 0.0 2.0 1.0"
      },
      {
        "title": "改一个量，解释曲线为什么变化",
        "paragraphs": [
          "把 learning_rate 从 0.1 改成 0.01，比较第 10 次与第 100 次更新的误差。参数的移动方向相同，但每一步更短，收敛更慢。再试 0.6，观察参数是否在目标附近来回放大。这个例子中，w 方向的二阶导数为 4，稳定步长需要小于 0.5。",
          "接着给 y 加少量随机噪声，例如用固定随机种子生成标准差 0.1 的噪声。最优损失会保留一部分残差，而学到的 w 和 b 接近原始关系。把数据噪声与优化尚未收敛区分开，是分析真实训练曲线的起点。"
        ],
        "steps": [
          "保持原始数据，记录学习率 0.01、0.1、0.6 的前 20 次损失。",
          "固定学习率 0.1，只改变标签噪声，比较最终残差。",
          "每次实验保存数据生成种子与参数设置，便于复查。"
        ]
      },
      {
        "title": "把这五步搬到 PyTorch 和深层网络",
        "paragraphs": [
          "PyTorch 中，预测对应 model(x)，损失对应 loss_fn(prediction, y)，自动微分由 loss.backward() 完成，参数更新由 optimizer.step() 完成。每轮先调用 optimizer.zero_grad()，使这一轮的梯度独立于上一轮。",
          "深层网络增加了中间表示和参数数量，但仍然沿用数据、预测、损失、反向传播、更新这条链。进入视觉模型、语言模型或机器人行为克隆时，先写出它们的输入、目标和损失，就能沿着同一思路读训练代码。"
        ]
      }
    ],
    "exercise": {
      "question": "将所有输入乘 10、目标 y 保持原值，最优 w 与 b 变成多少？继续使用学习率 0.1，会发生什么？",
      "answer": "最优参数变为 w = 0.2、b = 1，因为输入单位改变了。w 方向的曲率由 4 变为 400，对应的稳定步长上限由 0.5 降至 0.005；学习率 0.1 会使更新发散。可以缩小学习率，或先把输入归一化。"
    },
    "sources": [
      {
        "title": "D2L · Linear Regression from Scratch",
        "url": "https://d2l.ai/chapter_linear-regression/linear-regression-scratch.html"
      },
      {
        "title": "PyTorch · Optimizing Model Parameters",
        "url": "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html"
      }
    ],
    "resourceIds": [
      "d2l",
      "pytorch-basics",
      "mit-6s191",
      "udl"
    ],
    "taskTitle": "让程序自己找出 y = 2x + 1",
    "quickSteps": [
      {
        "title": "准备 5 个点",
        "text": "x 取 −2、−1、0、1、2，y 按 2x+1 生成。先把模型参数 w、b 都设为 0。"
      },
      {
        "title": "运行 200 次更新",
        "text": "保持 learning_rate=0.1，运行下方脚本。每次用预测误差算梯度，再更新 w 和 b。"
      },
      {
        "title": "看它是否找回答案",
        "text": "输出的四列依次是步数、损失、w、b。最后两项应接近 2 和 1；把 learning_rate 改成 0.6 再看损失。"
      }
    ],
    "quickResult": "200 次更新后，w = 2、b = 1，误差降到接近 0。",
    "knowledge": {
      "id": "gradient-training",
      "category": "dl",
      "direction": "optimization",
      "title": "损失、梯度与参数更新",
      "summary": "训练把预测误差变成参数的调整方向。损失定义“哪里错”，反向传播计算“怎样改”，优化器决定“改多少”。",
      "essentials": [
        {
          "title": "损失怎样告诉模型哪里错了？",
          "text": "损失是预测与目标之间的可计算差异。平方误差关注数值偏差，交叉熵关注正确类别的概率。模型最后学到的行为，取决于损失、样本分布与样本权重三者的共同作用。",
          "paragraphs": [
            "以回归为例，把每个样本的平方误差求平均，得到经验风险。写成 1/(2B) 是为了让求导时平方项产生的 2 抵消；这个常数不改变最优参数，但会缩放梯度。分类时先产生 logits，再通过 softmax 得到概率。正确类别概率从 0.9 降到 0.1，交叉熵从约 0.105 增到 2.303，说明低置信正确答案受到更强惩罚。",
            "多任务训练常把若干损失加权求和。权重不是装饰：米、弧度和类别对数概率的量纲与数值范围不同，直接相加可能让某一项主导更新。应先检查每项的定义、归一化方式与梯度规模，再调整相对权重。分类的软标签、回归中的异常值，也会改变什么样的目标函数更适合任务。"
          ],
          "equations": [
            {
              "latex": "\\mathcal L_{\\rm MSE}=\\frac1{2B}\\sum_{i=1}^{B}(\\hat y_i-y_i)^2,\\qquad \\mathcal L_{\\rm CE}=-\\frac1B\\sum_{i=1}^{B}\\log p_\\theta(y_i\\mid x_i)",
              "plain": "L_MSE=Σ(ŷᵢ−yᵢ)²/(2B)；L_CE=−Σlog pθ(yᵢ|xᵢ)/B",
              "terms": [
                {
                  "symbol": "B",
                  "meaning": "当前批次样本数"
                },
                {
                  "symbol": "ŷᵢ / yᵢ",
                  "meaning": "回归预测 / 真值；在分类式中 yᵢ 是目标类别"
                },
                {
                  "symbol": "pθ(yᵢ|xᵢ)",
                  "meaning": "模型给目标类别的概率"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_MSE=Σ(ŷᵢ−yᵢ)²/(2B)；L_CE=−Σlog pθ(yᵢ|xᵢ)/B\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">M</mi><mi mathvariant=\"normal\">S</mi><mi mathvariant=\"normal\">E</mi></mrow></msub><mo>=</mo><mfrac><mn>1</mn><mrow><mn>2</mn><mi>B</mi></mrow></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>B</mi></mrow></munderover><mo stretchy=\"false\">(</mo><msub><mover accent=\"true\"><mi>y</mi><mo>^</mo></mover><mi>i</mi></msub><mo>−</mo><msub><mi>y</mi><mi>i</mi></msub><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo>,</mo><mspace width=\"2em\" /><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">E</mi></mrow></msub><mo>=</mo><mo>−</mo><mfrac><mn>1</mn><mi>B</mi></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>B</mi></mrow></munderover><mi>log</mi><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>∣</mo><msub><mi>x</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
              "mathmlSource": "\\mathcal L_{\\rm MSE}=\\frac1{2B}\\sum_{i=1}^{B}(\\hat y_i-y_i)^2,\\qquad \\mathcal L_{\\rm CE}=-\\frac1B\\sum_{i=1}^{B}\\log p_\\theta(y_i\\mid x_i)"
            }
          ],
          "worked": {
            "title": "损失与业务指标的差别",
            "text": "分类准确率只统计预测类别对不对，对参数通常不可导。交叉熵使用完整概率，能提供连续的优化信号。因此训练用交叉熵，评估同时看准确率、校准或召回率，是不同职责的组合。"
          },
          "plain": [
            "先让模型做一次预测，再把预测和答案比较，差多少就得到一个损失值。回归常用平方误差；分类常用交叉熵，正确类别的概率越低，受到的惩罚越大。",
            "训练会反复降低这项损失。选择损失时，要先想清楚希望模型改进哪一种错误：数值偏差、类别判断，还是多个任务的组合。样本权重也会改变模型更关注哪类数据。"
          ]
        },
        {
          "title": "误差怎样传回每一个参数？",
          "text": "梯度回答“某个参数略增时，损失增加多快”。反向传播用链式法则把这个问题分解到每一层，共享中间计算；自动微分执行的是这些导数规则，不是通过反复试改参数估计答案。",
          "paragraphs": [
            "对最简单的预测 ŷ=wx+b，误差 e=ŷ−y。半平方损失对预测的导数是 e，预测对 w 的导数是 x，因此损失对 w 的导数为 ex，对 b 的导数为 e。复杂网络只是把这条链延长：某层参数影响中间激活，中间激活影响输出，输出再影响损失。分支节点把来自不同路径的梯度相加。",
            "小批量训练先对一组样本求平均梯度，再执行一次更新。PyTorch 默认把新梯度累加进参数的 .grad，因此普通训练循环要先清梯度；梯度累积训练则有意保留多次反传结果，并相应缩放损失。前向、清梯度、反向、更新分别承担计算输出、重置缓存、计算导数和修改参数的职责。"
          ],
          "equations": [
            {
              "latex": "\\hat y=wx+b,\\quad \\ell=\\frac12(\\hat y-y)^2,\\quad \\frac{\\partial\\ell}{\\partial w}=(\\hat y-y)x,\\quad \\frac{\\partial\\ell}{\\partial b}=\\hat y-y",
              "plain": "ŷ=wx+b；ℓ=½(ŷ−y)²；∂ℓ/∂w=(ŷ−y)x；∂ℓ/∂b=ŷ−y",
              "terms": [
                {
                  "symbol": "w / b",
                  "meaning": "斜率参数 / 偏置参数"
                },
                {
                  "symbol": "x / y",
                  "meaning": "单个输入与目标"
                },
                {
                  "symbol": "∂ℓ/∂w",
                  "meaning": "只改变 w 时损失的一阶变化率"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"ŷ=wx+b；ℓ=½(ŷ−y)²；∂ℓ/∂w=(ŷ−y)x；∂ℓ/∂b=ŷ−y\"><mrow><mover accent=\"true\"><mi>y</mi><mo>^</mo></mover><mo>=</mo><mi>w</mi><mi>x</mi><mo>+</mo><mi>b</mi><mo>,</mo><mspace width=\"1em\" /><mi>ℓ</mi><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo stretchy=\"false\">(</mo><mover accent=\"true\"><mi>y</mi><mo>^</mo></mover><mo>−</mo><mi>y</mi><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo>,</mo><mspace width=\"1em\" /><mfrac><mrow><mo>∂</mo><mi>ℓ</mi></mrow><mrow><mo>∂</mo><mi>w</mi></mrow></mfrac><mo>=</mo><mo stretchy=\"false\">(</mo><mover accent=\"true\"><mi>y</mi><mo>^</mo></mover><mo>−</mo><mi>y</mi><mo stretchy=\"false\">)</mo><mi>x</mi><mo>,</mo><mspace width=\"1em\" /><mfrac><mrow><mo>∂</mo><mi>ℓ</mi></mrow><mrow><mo>∂</mo><mi>b</mi></mrow></mfrac><mo>=</mo><mover accent=\"true\"><mi>y</mi><mo>^</mo></mover><mo>−</mo><mi>y</mi></mrow></math>",
              "mathmlSource": "\\hat y=wx+b,\\quad \\ell=\\frac12(\\hat y-y)^2,\\quad \\frac{\\partial\\ell}{\\partial w}=(\\hat y-y)x,\\quad \\frac{\\partial\\ell}{\\partial b}=\\hat y-y"
            }
          ],
          "worked": {
            "title": "顺着一条链计算一次",
            "text": "取 x=2、y=3、w=1、b=0，预测为 2，误差为 −1，所以 ∂ℓ/∂w=−2、∂ℓ/∂b=−1。学习率 0.1 时更新到 w=1.2、b=0.1，预测变成 2.5，损失从 0.5 降到 0.125。"
          },
          "plain": [
            "一个参数先影响中间结果，中间结果再影响最终预测。反向传播顺着这些依赖倒着计算，把最终误差换成每个参数的梯度，也就是参数略微增加时损失的变化率。",
            "优化器沿梯度的反方向修改参数，再用新参数重新预测。循环就是“预测、比较、求梯度、更新”。自动微分负责求梯度，优化器负责真正修改参数。"
          ]
        },
        {
          "title": "学习率为什么会决定训练成败？",
          "text": "负梯度给出局部下降方向，学习率决定沿这个方向走多远。局部曲率越大，同样的步长越容易越过低损失区域；梯度方向、步长和参数尺度必须一起理解。",
          "paragraphs": [
            "考虑一维二次函数 L(w)=λw²/2，梯度是 λw，更新后 w 乘上 1−ηλ。只有这个乘数的绝对值小于 1，迭代才收敛，即 0<η<2/λ。多维正定二次函数的最陡曲率对应 Hessian 最大特征值，给出类似的步长上限。神经网络曲率会随参数变化，这个分析用来解释现象，而非提供一个通用固定学习率。",
            "SGD 用小批量梯度近似总体梯度；动量对近期梯度做累积，降低来回摆动；Adam 还用二阶矩估计缩放每个坐标的更新。二阶矩统计梯度平方；Hessian 则描述损失对参数的二阶导数。训练初期逐渐提高学习率、后期衰减学习率，分别控制初始不稳定和后期细化；优化器状态、批量大小和梯度裁剪也会改变实际更新。"
          ],
          "equations": [
            {
              "latex": "w_{t+1}=(1-\\eta\\lambda)w_t,\\qquad |1-\\eta\\lambda|<1\\ \\Longleftrightarrow\\ 0<\\eta<2/\\lambda",
              "plain": "wₜ₊₁=(1−ηλ)wₜ；|1−ηλ|<1 等价于 0<η<2/λ",
              "terms": [
                {
                  "symbol": "η",
                  "meaning": "学习率"
                },
                {
                  "symbol": "λ",
                  "meaning": "二次函数的正曲率"
                },
                {
                  "symbol": "t",
                  "meaning": "参数更新次数"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"wₜ₊₁=(1−ηλ)wₜ；|1−ηλ|&lt;1 等价于 0&lt;η&lt;2/λ\"><mrow><msub><mi>w</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>η</mi><mi>λ</mi><mo stretchy=\"false\">)</mo><msub><mi>w</mi><mi>t</mi></msub><mo>,</mo><mspace width=\"2em\" /><mo stretchy=\"false\">|</mo><mn>1</mn><mo>−</mo><mi>η</mi><mi>λ</mi><mo stretchy=\"false\">|</mo><mo>&lt;</mo><mn>1</mn><mtext> </mtext><mi>⟺</mi><mtext> </mtext><mn>0</mn><mo>&lt;</mo><mi>η</mi><mo>&lt;</mo><mn>2</mn><mo>/</mo><mi>λ</mi></mrow></math>",
              "mathmlSource": "w_{t+1}=(1-\\eta\\lambda)w_t,\\qquad |1-\\eta\\lambda|<1\\ \\Longleftrightarrow\\ 0<\\eta<2/\\lambda"
            }
          ],
          "worked": {
            "title": "用曲率看步长",
            "text": "λ=10 时，η=0.1 一步到达最小点；η=0.15 让参数每步乘以 −0.5，正负交替但逐渐收敛；η=0.25 让参数每步乘以 −1.5，振幅不断增大。"
          },
          "plain": [
            "梯度给出局部调整方向，学习率决定走多远。沿着陡峭的损失曲面走得太远，就容易越过最低点；步长小一些，通常更稳，但需要更多次更新。",
            "SGD 使用当前批次的梯度，动量还参考近期方向，Adam 会按各参数的梯度统计调整步幅。观察训练时，把损失曲线与验证表现放在一起，才能判断更新有没有帮助新数据。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "预测",
          "text": "模型用当前参数计算输出"
        },
        {
          "label": "损失",
          "text": "将输出与监督目标比较"
        },
        {
          "label": "梯度",
          "text": "链式法则求参数影响"
        },
        {
          "label": "更新",
          "text": "优化器产生下一组参数"
        }
      ],
      "sources": [
        {
          "title": "PyTorch · Optimizing Model Parameters",
          "url": "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html",
          "focus": "Loss Function、Optimizer：区分目标函数与更新规则。"
        },
        {
          "title": "D2L · Linear Regression from Scratch",
          "url": "https://d2l.ai/chapter_linear-regression/linear-regression-scratch.html",
          "focus": "Defining the Loss Function 与 Training：对应前向、梯度与更新。"
        },
        {
          "title": "D2L · Gradient Descent",
          "url": "https://d2l.ai/chapter_optimization/gd.html",
          "focus": "一维与多维梯度下降：步长、局部近似与 Hessian 的关系。"
        }
      ],
      "connections": [
        "mlp-experiment",
        "generalization-evaluation"
      ],
      "examplePurpose": "线性回归把全部参数压缩为斜率和截距，可以直接看见损失、梯度和参数更新之间的关系。",
      "flow": {
        "title": "一次参数更新，数据怎样走",
        "steps": [
          {
            "label": "模型预测",
            "input": "输入 x + 当前参数 θ",
            "operation": "输入经过网络得到预测。当前参数决定每一层怎样组合信息，这次前向计算也保留反向求导所需的中间结果。",
            "output": "预测 ŷ → 损失函数"
          },
          {
            "label": "比较答案",
            "input": "预测 ŷ + 目标 y",
            "operation": "损失函数把预测与答案之间的差异压成一个数。它规定这次训练重点惩罚哪一种错误，形成统一的优化目标。",
            "output": "标量损失 L → 反向传播"
          },
          {
            "label": "计算梯度",
            "input": "损失 L + 计算图",
            "operation": "沿计算图应用链式法则，计算每个参数对损失的影响。梯度与对应参数拥有相同形状，告诉优化器调整方向。",
            "output": "参数梯度 ∇L → 优化器"
          },
          {
            "label": "更新参数",
            "input": "梯度 + 学习率 + 优化器状态",
            "operation": "优化器计算这一步的参数改变量。得到的新参数用于下一批数据；反复执行这个循环，模型逐渐适应训练目标。",
            "output": "新参数 θ′ → 下一次预测"
          }
        ],
        "caption": "蓝色输入、绿色计算、橙色输出；更新后的参数回到预测环节。"
      },
      "figures": [
        {
          "id": "resnet",
          "file": "resnet.png",
          "sourceUrl": "https://arxiv.org/pdf/1512.03385v1",
          "paperTitle": "Deep Residual Learning for Image Recognition",
          "authors": "Kaiming He、Xiangyu Zhang、Shaoqing Ren、Jian Sun",
          "year": 2015,
          "figure": "Figure 2",
          "page": 2,
          "alt": "ResNet 原论文残差块：输入 x 分成两路，一路经过两个权重层得到 F(x)，另一路恒等传递；两路相加后经过 ReLU。",
          "reading": [
            "从顶部 x 往下：主分支经过两个权重层和中间的 ReLU，学习一个变换 F(x)。",
            "沿右侧弧线看：同一份 x 直接传到底部，与 F(x) 逐元素相加，得到 F(x)+x。",
            "最后经过 ReLU 输出。残差结构让网络能在已有表示上学习增量，也为梯度提供一条短路径。"
          ],
          "guideIds": [
            "mlp-experiment",
            "gradient-training"
          ],
          "context": "2015 年 ResNet 原论文的残差块，用于理解跳跃连接与深层网络训练。",
          "width": 1801,
          "height": 1016,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/resnet.png"
        }
      ],
      "diagrams": [
        {
          "id": "dl-residual",
          "file": "dl-residual.svg",
          "guideId": "gradient-training",
          "sectionIndex": 0,
          "title": "把预测误差看成图上的距离",
          "caption": "橙色虚线连接预测与答案；平方误差把这段有方向的差，变成非负惩罚。",
          "alt": "橙色虚线连接预测与答案；平方误差把这段有方向的差，变成非负惩罚。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-residual.svg"
        },
        {
          "id": "dl-chain-rule",
          "file": "dl-chain-rule.svg",
          "guideId": "gradient-training",
          "sectionIndex": 1,
          "title": "反向传播沿局部导数相乘",
          "caption": "蓝箭头计算预测和损失；橙箭头把局部导数相乘，得到参数该往哪个方向调整。",
          "alt": "蓝箭头计算预测和损失；橙箭头把局部导数相乘，得到参数该往哪个方向调整。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-chain-rule.svg"
        }
      ]
    }
  },
  {
    "id": "mlp-experiment",
    "category": "dl",
    "track": "foundation",
    "title": "亲手训练一个两层网络",
    "subtitle": "张量形状、反向传播与实验拆分",
    "lead": "用一个非线性分类问题串起网络结构与实验流程：给二维坐标分类，计算每一层的梯度，再用独立数据评估模型。",
    "level": "入门",
    "prerequisites": "矩阵乘法、导数、Python / NumPy；可先阅读“从一条直线，拆开一次模型训练”。",
    "objectives": [
      "理解隐藏层如何改变表示。",
      "对照每个梯度的形状，写出完整反向传播。",
      "分开训练、验证与测试数据，解释损失和准确率。"
    ],
    "sections": [
      {
        "title": "构造一个线性分类器难以表达的问题",
        "paragraphs": [
          "在 [-1, 1]² 中随机取 320 个点。如果两个坐标同号，标签为 1；异号则为 0。因此右上和左下属于一类，另两个象限属于另一类。一条直线无法把两块对角区域同时隔开。",
          "使用隐藏层 h = tanh(XW₁ + b₁)，把二维坐标变成 16 维表示，再通过线性层和 sigmoid 得到类别为 1 的概率。tanh 提供非线性变换，使组合后的决策边界能够弯曲。"
        ],
        "formula": "X: N×2；W₁: 2×16；b₁: 1×16\nh: N×16；W₂: 16×1；b₂: 1×1\np = sigmoid(hW₂ + b₂): N×1"
      },
      {
        "title": "在拟合之前拆分数据",
        "paragraphs": [
          "先打乱样本，取 200 个训练点、60 个验证点和60 个测试点。训练集参与梯度计算，验证集帮助选择隐藏层大小和训练轮数，测试集用于选定方案后的最终评估。这样，“拟合得好”与“对新数据有效”分别有了观察窗口。",
          "本例使用固定随机种子 7，方便核对输出。真实任务还可以按时间、拍摄场景或机器人轨迹分组拆分：同一条轨迹中的相邻帧高度相关，将它们随机分散到训练和测试中会使结果偏乐观。"
        ]
      },
      {
        "title": "从损失沿计算图往回走",
        "paragraphs": [
          "二分类交叉熵衡量预测概率与标签之间的差异。把 sigmoid 与交叉熵连起来求导，输出层 logit 的梯度恰好是 (p − y)/N。先算输出层的参数梯度，再把梯度通过 W₂ 传回隐藏层。",
          "tanh 的导数是 1 − h²，因此隐藏层梯度是 (dz W₂ᵀ) ⊙ (1 − h²)。这里的 ⊙ 表示逐元素乘法。所有梯度应先算完，再统一修改权重，这样整次反向传播使用的是同一组参数。"
        ],
        "formula": "L = −mean[y log p + (1−y) log(1−p)]\ndz = (p−y)/N\ndW₂ = hᵀ dz；dh = (dz W₂ᵀ) ⊙ (1−h²)\ndW₁ = Xᵀ dh"
      },
      {
        "title": "运行一个可重复的小实验",
        "paragraphs": [
          "下面代码只依赖 NumPy，直接生成数据并训练网络。输出依次给出训练、验证和测试集的交叉熵与准确率。准确率按 0.5 阈值计算，交叉熵还反映预测信心，因此它们提供不同的信息。",
          "若把预测概率从 0.6 提高到 0.9，标签都为 1 时准确率保持不变，而交叉熵会降低。查看输出后，再检查坐标接近 0 的点：它们位于真实类别边界附近，通常更难预测。"
        ],
        "code": "import numpy as np\n\nrng = np.random.default_rng(7)\nX = rng.uniform(-1, 1, (320, 2))\ny = (X[:, 0] * X[:, 1] > 0).astype(float).reshape(-1, 1)\norder = rng.permutation(len(X))\nX, y = X[order], y[order]\nxt, yt = X[:200], y[:200]\nxv, yv = X[200:260], y[200:260]\nxs, ys = X[260:], y[260:]\nW1 = rng.normal(0, .6, (2, 16))\nb1 = np.zeros((1, 16))\nW2 = rng.normal(0, .2, (16, 1))\nb2 = np.zeros((1, 1))\n\ndef forward(x):\n    h = np.tanh(x @ W1 + b1)\n    p = 1 / (1 + np.exp(-(h @ W2 + b2)))\n    return h, p\n\nfor step in range(2500):\n    h, p = forward(xt)\n    dz = (p - yt) / len(xt)\n    dW2, db2 = h.T @ dz, dz.sum(axis=0, keepdims=True)\n    dh = (dz @ W2.T) * (1 - h * h)\n    dW1, db1 = xt.T @ dh, dh.sum(axis=0, keepdims=True)\n    W1 -= .15 * dW1\n    b1 -= .15 * db1\n    W2 -= .15 * dW2\n    b2 -= .15 * db2\n\nfor name, x, target in [(\"train\", xt, yt), (\"validation\", xv, yv), (\"test\", xs, ys)]:\n    _, p = forward(x)\n    loss = -np.mean(target * np.log(p + 1e-9) + (1-target) * np.log(1-p + 1e-9))\n    accuracy = np.mean((p >= .5) == target)\n    print(name, round(loss, 4), round(accuracy, 4))\n",
        "codeLanguage": "python",
        "expected": "train 0.0823 0.985\nvalidation 0.1026 0.9833\ntest 0.0915 0.9833"
      },
      {
        "title": "读懂结果，再决定改动",
        "paragraphs": [
          "把隐藏单元数量改成 2、4、16，保持数据划分与更新次数一致，观察表达能力如何影响误差。再把训练集缩小到 20 个点，比较训练与验证表现的差距。这组对照让你分别看到模型容量与数据量的作用。",
          "在 PyTorch 中，这个模型可对应 Linear(2,16)、Tanh、Linear(16,1)。使用 BCEWithLogitsLoss 时，最后一层直接输出 logit，由损失函数内部处理 sigmoid 的数值计算；预测时再通过 sigmoid 转成概率。",
          "阅读更大的视觉或语言模型时，可以保留这套检查方式：每一层是什么形状、目标如何构造、梯度从何处流入、验证集是否与训练集独立。"
        ]
      }
    ],
    "exercise": {
      "question": "把 tanh 去掉，让隐藏层直接等于 XW₁+b₁。保留两层线性层后，为什么仍然难以解决这个分类问题？",
      "answer": "两层线性变换可以合并成一层：z = X(W₁W₂) + b₁W₂ + b₂。sigmoid 以 z = 0 为分类边界，所以最终仍是一条直线。增加线性层的数量没有改变这类模型的线性边界；引入非线性激活后，隐藏层才能形成更丰富的表示。"
    },
    "sources": [
      {
        "title": "PyTorch · Training with PyTorch",
        "url": "https://docs.pytorch.org/tutorials/beginner/introyt/trainingyt.html"
      },
      {
        "title": "PyTorch · Neural Networks",
        "url": "https://docs.pytorch.org/tutorials/beginner/blitz/neural_networks_tutorial.html"
      }
    ],
    "resourceIds": [
      "fastai",
      "cs231n",
      "pytorch-basics",
      "udl",
      "mit-6s191"
    ],
    "taskTitle": "训练一个网络，判断两个数是否同号",
    "quickSteps": [
      {
        "title": "定义输入和标签",
        "text": "每个样本是两个 [−1,1] 内的数。同号标为 1，异号标为 0；脚本生成 320 个样本。"
      },
      {
        "title": "运行两层网络",
        "text": "用 200 个样本训练，另留 60 个验证、60 个测试。隐藏层有 16 个 tanh 神经元，运行 2500 次更新。"
      },
      {
        "title": "检查没见过的数据",
        "text": "输出每行是数据划分、损失、准确率。把 W1、b1、W2 的形状从 (2,16)、(1,16)、(16,1) 改成 (2,2)、(1,2)、(2,1)，再比较 test 准确率。"
      }
    ],
    "quickResult": "测试集准确率约 98.3%。代码包含前向计算、反向传播和独立测试集。",
    "knowledge": {
      "id": "mlp-experiment",
      "category": "dl",
      "direction": "networks",
      "title": "神经网络、非线性与反向传播",
      "summary": "神经网络通过多层可学习变换，把原始输入改写为更容易完成任务的表示；非线性让深度带来新的表达能力。",
      "essentials": [
        {
          "title": "一层神经网络怎样改变输入？",
          "text": "全连接层对每个输入做线性组合，再经过非线性激活。把形状写清楚，能同时理解每个参数的作用和多层之间的连接方式。下面采用样本按行堆叠的批量记法。",
          "paragraphs": [
            "输入矩阵 X 有 B 行、d_in 列，每行是一个样本；权重 W 有 d_in 行、d_out 列，每列描述一个输出神经元如何组合所有输入。XW 得到 B×d_out，偏置 b 对每行广播。ReLU 把负预激活置零，正值保留；不同神经元因权重不同，可以响应不同输入方向，下一层再组合这些响应。",
            "非线性是关键。若去掉激活，两层线性变换可展开为 XW₁W₂+b₁W₂+b₂，仍是一个线性层。堆叠只改变参数分解，没有增加可表达函数的类型。加入 ReLU 后，不同输入会激活不同神经元组合，使输入空间被分成若干线性区域；网络便能表示单条直线无法分开的类别。"
          ],
          "equations": [
            {
              "latex": "X\\in\\mathbb R^{B\\times d_{\\rm in}},\\quad W\\in\\mathbb R^{d_{\\rm in}\\times d_{\\rm out}},\\qquad H=\\operatorname{ReLU}(XW+b)",
              "plain": "X∈R^(B×d_in)，W∈R^(d_in×d_out)，H=ReLU(XW+b)",
              "terms": [
                {
                  "symbol": "B",
                  "meaning": "批次中的样本数"
                },
                {
                  "symbol": "d_in / d_out",
                  "meaning": "输入特征维度 / 输出特征维度"
                },
                {
                  "symbol": "b / H",
                  "meaning": "长度为 d_out 的偏置 / B×d_out 的隐层表示"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"X∈R^(B×d_in)，W∈R^(d_in×d_out)，H=ReLU(XW+b)\"><mrow><mi>X</mi><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mrow><mi>B</mi><mo>×</mo><msub><mi>d</mi><mrow><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">n</mi></mrow></msub></mrow></msup><mo>,</mo><mspace width=\"1em\" /><mi>W</mi><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mrow><msub><mi>d</mi><mrow><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">n</mi></mrow></msub><mo>×</mo><msub><mi>d</mi><mrow><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">u</mi><mi mathvariant=\"normal\">t</mi></mrow></msub></mrow></msup><mo>,</mo><mspace width=\"2em\" /><mi>H</mi><mo>=</mo><mo>ReLU</mo><mo stretchy=\"false\">(</mo><mi>X</mi><mi>W</mi><mo>+</mo><mi>b</mi><mo stretchy=\"false\">)</mo></mrow></math>",
              "mathmlSource": "X\\in\\mathbb R^{B\\times d_{\\rm in}},\\quad W\\in\\mathbb R^{d_{\\rm in}\\times d_{\\rm out}},\\qquad H=\\operatorname{ReLU}(XW+b)"
            }
          ],
          "worked": {
            "title": "参数量怎样算",
            "text": "输入维度 4、输出维度 8 的全连接层有 4×8=32 个权重，加 8 个偏置，共 40 个可训练参数。批次从 16 改成 64 只增加本次计算的数据量，不改变参数数量。"
          },
          "plain": [
            "一层全连接网络先给输入的每个分量乘上权重，再相加并加上偏置。多个输出神经元使用不同权重，因此能从同一份输入中提取不同组合。",
            "接着用激活函数改变这些数值。ReLU 保留正数、把负数变成零；不同输入会开启不同的神经元组合。多层网络由此能逐步形成更复杂的表示。"
          ]
        },
        {
          "title": "为什么越早的层也能学到东西？",
          "text": "对单个样本，隐藏层写成 z=Wx+b、h=φ(z)。如果已经知道损失对 h 的梯度，就能先求对 z 的梯度，再得到 W、b 与上一层输入的梯度。这一节使用列向量记法。",
          "paragraphs": [
            "激活是逐元素作用的，所以对 z 的梯度等于上游梯度逐元素乘 φ′(z)。设这个结果为 δ：第 j 个神经元的权重 W_jk 每增加一点，会让 z_j 增加 x_k 倍，因此该权重的梯度为 δ_j x_k。把所有 j、k 排成矩阵，正好就是 δxᵀ。批量情况再按损失定义对各样本梯度求和或求平均。",
            "传回上一层的梯度是 Wᵀδ，它把每个输出神经元对输入的影响加总。连续很多层都会重复矩阵乘法与激活导数乘法：若这些因子长期很小，早期层几乎收不到信号；长期放大，则可能梯度爆炸。初始化、归一化、残差路径和梯度裁剪分别从不同位置改变这个传播过程。"
          ],
          "equations": [
            {
              "latex": "\\delta=\\frac{\\partial L}{\\partial h}\\odot\\phi^{\\prime}(z),\\quad \\frac{\\partial L}{\\partial W}=\\delta x^\\top,\\quad \\frac{\\partial L}{\\partial b}=\\delta,\\quad \\frac{\\partial L}{\\partial x}=W^\\top\\delta",
              "plain": "δ=(∂L/∂h)⊙φ′(z)；∂L/∂W=δxᵀ；∂L/∂b=δ；∂L/∂x=Wᵀδ",
              "terms": [
                {
                  "symbol": "δ",
                  "meaning": "损失对当前层预激活 z 的梯度"
                },
                {
                  "symbol": "⊙",
                  "meaning": "逐元素相乘"
                },
                {
                  "symbol": "δxᵀ",
                  "meaning": "输出梯度与输入向量的外积，形状与 W 一致"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"δ=(∂L/∂h)⊙φ′(z)；∂L/∂W=δxᵀ；∂L/∂b=δ；∂L/∂x=Wᵀδ\"><mrow><mi>δ</mi><mo>=</mo><mfrac><mrow><mo>∂</mo><mi>L</mi></mrow><mrow><mo>∂</mo><mi>h</mi></mrow></mfrac><mo>⊙</mo><msup><mi>ϕ</mi><mrow><mi>′</mi></mrow></msup><mo stretchy=\"false\">(</mo><mi>z</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><mfrac><mrow><mo>∂</mo><mi>L</mi></mrow><mrow><mo>∂</mo><mi>W</mi></mrow></mfrac><mo>=</mo><mi>δ</mi><msup><mi>x</mi><mo>⊤</mo></msup><mo>,</mo><mspace width=\"1em\" /><mfrac><mrow><mo>∂</mo><mi>L</mi></mrow><mrow><mo>∂</mo><mi>b</mi></mrow></mfrac><mo>=</mo><mi>δ</mi><mo>,</mo><mspace width=\"1em\" /><mfrac><mrow><mo>∂</mo><mi>L</mi></mrow><mrow><mo>∂</mo><mi>x</mi></mrow></mfrac><mo>=</mo><msup><mi>W</mi><mo>⊤</mo></msup><mi>δ</mi></mrow></math>",
              "mathmlSource": "\\delta=\\frac{\\partial L}{\\partial h}\\odot\\phi^{\\prime}(z),\\quad \\frac{\\partial L}{\\partial W}=\\delta x^\\top,\\quad \\frac{\\partial L}{\\partial b}=\\delta,\\quad \\frac{\\partial L}{\\partial x}=W^\\top\\delta"
            }
          ],
          "worked": {
            "title": "ReLU 的梯度门",
            "text": "当 z_j<0 时，该单元的局部导数为 0，本样本不会通过它更新输入连接；z_j>0 时导数为 1。若一个单元对所有训练样本都长期处于负区间，就容易出现“死 ReLU”。"
          },
          "plain": [
            "输出层的误差会逐层传回来。某层收到上游梯度后，先经过激活函数的导数，再结合该层输入，计算每条连接应该怎样调整。每一层都遵循同一条链式法则。",
            "很多层连续相乘时，梯度可能逐渐缩小或放大。初始化决定起点，归一化调节中间数值，残差连接提供更直接的传播路径；这些设计共同影响深层网络是否容易训练。"
          ]
        },
        {
          "title": "残差连接为什么有助于训练？",
          "text": "残差块写成 hₗ₊₁=hₗ+Fₗ(hₗ)。模型学习在已有表示上增加什么改变量。求导时出现单位矩阵 I，使梯度可以沿直接相加的路径传播。",
          "paragraphs": [
            "普通堆叠层的梯度反复乘各层 Jacobian；残差块的局部 Jacobian 则是 I+J_F。即使某个变换分支的导数较小，恒等路径仍能传递信号。相加要求两条分支维度相同，改变通道数时通常需要额外投影。残差连接改善优化条件，但最终梯度还受所有分支、归一化位置和参数状态共同影响。",
            "归一化解决另一个问题：中间激活尺度漂移。LayerNorm 对单个样本的特征维度计算均值与方差，再施加可学习的缩放和平移；BatchNorm 的训练统计量依赖批次。模型容量、训练是否容易和测试是否泛化是三个不同维度。理解结构时，要分别问它新增了什么函数表达、怎样改变梯度、训练与推理行为是否一致。"
          ],
          "equations": [
            {
              "latex": "h_{l+1}=h_l+F_l(h_l),\\qquad \\frac{\\partial h_{l+1}}{\\partial h_l}=I+J_{F_l}",
              "plain": "hₗ₊₁=hₗ+Fₗ(hₗ)；∂hₗ₊₁/∂hₗ=I+J_Fₗ",
              "terms": [
                {
                  "symbol": "hₗ",
                  "meaning": "第 l 层的表示"
                },
                {
                  "symbol": "Fₗ / J_Fₗ",
                  "meaning": "可学习的残差分支 / 该分支对输入的 Jacobian"
                },
                {
                  "symbol": "I",
                  "meaning": "恒等映射贡献的单位矩阵"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"hₗ₊₁=hₗ+Fₗ(hₗ)；∂hₗ₊₁/∂hₗ=I+J_Fₗ\"><mrow><msub><mi>h</mi><mrow><mi>l</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>h</mi><mi>l</mi></msub><mo>+</mo><msub><mi>F</mi><mi>l</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>h</mi><mi>l</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><mfrac><mrow><mo>∂</mo><msub><mi>h</mi><mrow><mi>l</mi><mo>+</mo><mn>1</mn></mrow></msub></mrow><mrow><mo>∂</mo><msub><mi>h</mi><mi>l</mi></msub></mrow></mfrac><mo>=</mo><mi>I</mi><mo>+</mo><msub><mi>J</mi><mrow><msub><mi>F</mi><mi>l</mi></msub></mrow></msub></mrow></math>",
              "mathmlSource": "h_{l+1}=h_l+F_l(h_l),\\qquad \\frac{\\partial h_{l+1}}{\\partial h_l}=I+J_{F_l}"
            }
          ],
          "decision": {
            "title": "如何诊断网络问题",
            "text": "训练损失始终降不下来，先查形状、激活、梯度和更新；训练很好而验证很差，转向数据切分、容量与正则化。增加深度只改变模型能力，不能替代对误差来源的判断。"
          },
          "plain": [
            "残差块把一份输入直接送到输出，再加上网络算出的改变量。这样一来，网络可以在已有信息上逐步修正；反向传播时，也多了一条直接传回梯度的路径。",
            "相加的两份表示需要维度匹配，维度变化时可以先做投影。理解一个网络结构时，分别看它能表达什么、梯度怎样传播，以及新数据上的效果如何。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "输入特征",
          "text": "数值、像素或 Token 向量"
        },
        {
          "label": "隐层表示",
          "text": "线性组合与非线性变换"
        },
        {
          "label": "任务输出",
          "text": "类别概率或连续数值"
        }
      ],
      "sources": [
        {
          "title": "PyTorch · Neural Networks",
          "url": "https://docs.pytorch.org/tutorials/beginner/blitz/neural_networks_tutorial.html",
          "focus": "Define the network 与 Backprop：看层结构如何接入计算图。"
        },
        {
          "title": "PyTorch · Training with PyTorch",
          "url": "https://docs.pytorch.org/tutorials/beginner/introyt/trainingyt.html",
          "focus": "The Training Loop：参数更新与验证阶段的区别。"
        },
        {
          "title": "ResNet · Deep Residual Learning",
          "url": "https://arxiv.org/abs/1512.03385",
          "focus": "第 3.1–3.2 节：残差函数、恒等捷径与维度匹配。"
        }
      ],
      "connections": [
        "gradient-training",
        "representation-learning"
      ],
      "examplePurpose": "同号分类的两个正类区域彼此分离。两层网络的例子帮助理解非线性如何改变决策边界。",
      "flow": {
        "title": "两层网络的一次前向计算",
        "steps": [
          {
            "label": "输入特征",
            "input": "B 个样本，每个 d_in 维",
            "operation": "把样本按行排成矩阵。每一列表示一个输入特征；批次大小控制一次处理多少样本，特征维度决定第一层权重的形状。",
            "output": "X：B×d_in"
          },
          {
            "label": "线性组合",
            "input": "X + 权重 W₁ + 偏置 b₁",
            "operation": "每个隐藏神经元对输入做自己的加权求和。权重决定关注哪些特征，偏置调整这个神经元在什么输入范围内响应。",
            "output": "Z：B×d_hidden"
          },
          {
            "label": "非线性激活",
            "input": "隐藏层预激活 Z",
            "operation": "逐元素应用 ReLU，让负数变为零。不同输入会激活不同单元，下一层因此能够组合出分段的、弯曲的决策区域。",
            "output": "H：B×d_hidden"
          },
          {
            "label": "任务输出",
            "input": "隐藏表示 H + 输出层参数",
            "operation": "输出层把特征变成任务需要的数值。分类时输出类别分数，训练损失再比较这些分数与目标类别，并启动反向传播。",
            "output": "类别分数：B×d_out"
          }
        ],
        "caption": "本图采用样本按行排列的批量记法；权重在所有样本之间共享。"
      },
      "figures": [
        {
          "id": "resnet",
          "file": "resnet.png",
          "sourceUrl": "https://arxiv.org/pdf/1512.03385v1",
          "paperTitle": "Deep Residual Learning for Image Recognition",
          "authors": "Kaiming He、Xiangyu Zhang、Shaoqing Ren、Jian Sun",
          "year": 2015,
          "figure": "Figure 2",
          "page": 2,
          "alt": "ResNet 原论文残差块：输入 x 分成两路，一路经过两个权重层得到 F(x)，另一路恒等传递；两路相加后经过 ReLU。",
          "reading": [
            "从顶部 x 往下：主分支经过两个权重层和中间的 ReLU，学习一个变换 F(x)。",
            "沿右侧弧线看：同一份 x 直接传到底部，与 F(x) 逐元素相加，得到 F(x)+x。",
            "最后经过 ReLU 输出。残差结构让网络能在已有表示上学习增量，也为梯度提供一条短路径。"
          ],
          "guideIds": [
            "mlp-experiment",
            "gradient-training"
          ],
          "context": "2015 年 ResNet 原论文的残差块，用于理解跳跃连接与深层网络训练。",
          "width": 1801,
          "height": 1016,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/resnet.png"
        }
      ],
      "diagrams": [
        {
          "id": "dl-relu",
          "file": "dl-relu.svg",
          "guideId": "mlp-experiment",
          "sectionIndex": 0,
          "title": "非线性来自哪里",
          "caption": "ReLU 在零点改变斜率：负输入输出零，正输入原样通过，多层网络由此组合出更复杂的关系。",
          "alt": "ReLU 在零点改变斜率：负输入输出零，正输入原样通过，多层网络由此组合出更复杂的关系。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-relu.svg"
        },
        {
          "id": "dl-residual-path",
          "file": "dl-residual-path.svg",
          "guideId": "mlp-experiment",
          "sectionIndex": 2,
          "title": "输入与学到的变化相加",
          "caption": "中间分支学习 F(x)，上方通路直接传递 x；两条通路在加号处汇合。该结构也支持梯度直接传播。",
          "alt": "中间分支学习 F(x)，上方通路直接传递 x；两条通路在加号处汇合。该结构也支持梯度直接传播。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-residual-path.svg"
        }
      ]
    }
  },
  {
    "id": "representation-learning",
    "category": "dl",
    "title": "表征学习与预训练特征",
    "subtitle": "表征是模型用来描述输入的向量。好的表征保留任务需要的信息，使分类、检索或定位能用较简单的后续模型完成。",
    "lead": "表征是模型用来描述输入的向量。好的表征保留任务需要的信息，使分类、检索或定位能用较简单的后续模型完成。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "CS231n · Transfer Learning",
        "url": "https://cs231n.github.io/transfer-learning/",
        "focus": "三种迁移方式：固定特征、微调、重新训练。"
      },
      {
        "title": "Meta · DINOv3",
        "url": "https://ai.meta.com/research/publications/dinov3/",
        "focus": "Abstract：通用视觉特征与 Gram anchoring 对密集特征的作用。"
      }
    ],
    "resourceIds": [
      "clip",
      "cs231n",
      "dinov3"
    ],
    "knowledge": {
      "id": "representation-learning",
      "category": "dl",
      "direction": "representations",
      "title": "表征学习与预训练特征",
      "summary": "表征是模型用来描述输入的向量。好的表征保留任务需要的信息，使分类、检索或定位能用较简单的后续模型完成。",
      "essentials": [
        {
          "title": "什么样的特征才算有用？",
          "text": "表征是编码器把输入映射成的特征。它的价值在于：任务需要的信息是否被保留下来，后续模型能否方便地取出这些信息。训练目标与数据增强一起规定这种取舍。",
          "paragraphs": [
            "图像分类希望同一物体在不同光照下仍有相近特征，这是一种不变性；定位和抓取却需要物体位置变化时特征随之移动，这更接近等变性。把整张图压成一个全局向量适合检索，但可能丢失像素间的位置关系；保留 patch 或特征图，才方便预测分割、深度与空间对应。全局语义强和空间细节好可以分别测量。",
            "数据增强相当于声明“这些变化不应该影响答案”。颜色扰动常用于弱化光照因素，但颜色本身决定类别时就会破坏监督信号。随机裁剪能建立不同视图的一致性，过度裁剪也可能让两张视图包含不同物体。设计增强时应先写清任务的不变量，避免把任务需要的信息主动抹掉。"
          ],
          "equations": [
            {
              "latex": "z=f_\\theta(x),\\qquad f_\\theta(Tx)\\approx f_\\theta(x)\\ \\text{(invariance)}",
              "plain": "z=fθ(x)；若希望对变换 T 不敏感，则 fθ(Tx)≈fθ(x)",
              "terms": [
                {
                  "symbol": "x / z",
                  "meaning": "原始输入 / 学到的表征"
                },
                {
                  "symbol": "T",
                  "meaning": "希望忽略的输入变换，如一定范围内的亮度变化"
                },
                {
                  "symbol": "fθ",
                  "meaning": "可训练的编码器"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"z=fθ(x)；若希望对变换 T 不敏感，则 fθ(Tx)≈fθ(x)\"><mrow><mi>z</mi><mo>=</mo><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>T</mi><mi>x</mi><mo stretchy=\"false\">)</mo><mo>≈</mo><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mtext> </mtext><mtext>(invariance)</mtext></mrow></math>",
              "mathmlSource": "z=f_\\theta(x),\\qquad f_\\theta(Tx)\\approx f_\\theta(x)\\ \\text{(invariance)}"
            }
          ],
          "decision": {
            "title": "先确定输出粒度",
            "text": "图像检索常用一个全局向量；像素分割需要局部特征；机器人策略还需要这些局部特征与相机标定、机械臂坐标建立联系。选择编码器时，先看目标任务需要哪种空间信息。"
          },
          "plain": [
            "编码器把图片转换成一组向量。做检索时，向量要让内容相近的图片容易匹配；做分割或抓取时，还要保留物体的位置和边缘。目标任务决定哪些信息重要。",
            "数据增强会告诉模型哪些变化可以忽略。例如适度改变亮度，有助于识别同一物体；如果任务正好需要区分颜色，增强就要保留这项信息。选择增强要从任务出发。"
          ]
        },
        {
          "title": "没有人工标签，特征怎样学出来？",
          "text": "对比学习把匹配视图设为正样本，把其他视图设为候选负样本。损失要求正样本在候选集合中获得更高相似度，使“离谁近”成为训练信号。",
          "paragraphs": [
            "SimCLR 对每张图产生两份增强视图，先经编码器，再经投影头得到用于对比的向量。对于一个锚点，分子是它与正样本相似度的指数，分母包含正样本和其他候选样本。负对数把任务变成“从候选集合中认出匹配项”。温度 τ 控制相似度差异被放大的程度；τ 越小，模型越关注相似度高的竞争项。",
            "如果只让两个视图相似，而所有图片都输出同一个向量，也能完成这个局部目标，这叫表示塌缩。对比学习通过竞争样本提供区分压力；BYOL 使用预测头、停止梯度与缓慢更新的目标网络建立不对称训练结构。它们处理塌缩的机制不同。与此同时，负样本中可能包含语义相同的图像，这会让实例区分目标与理想语义聚类产生差异。"
          ],
          "equations": [
            {
              "latex": "\\ell_i=-\\log\\frac{\\exp(\\operatorname{sim}(z_i,z_j)/\\tau)}{\\sum_{k\\ne i}\\exp(\\operatorname{sim}(z_i,z_k)/\\tau)}",
              "plain": "ℓᵢ=−log [ exp(sim(zᵢ,zⱼ)/τ) / Σ_(k≠i) exp(sim(zᵢ,zₖ)/τ) ]",
              "terms": [
                {
                  "symbol": "i / j",
                  "meaning": "锚点视图 / 与它来自同一原图的正视图"
                },
                {
                  "symbol": "sim",
                  "meaning": "常用归一化向量的点积，即余弦相似度"
                },
                {
                  "symbol": "τ",
                  "meaning": "正数温度参数；分母排除锚点自身"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"ℓᵢ=−log [ exp(sim(zᵢ,zⱼ)/τ) / Σ_(k≠i) exp(sim(zᵢ,zₖ)/τ) ]\"><mrow><msub><mi>ℓ</mi><mi>i</mi></msub><mo>=</mo><mo>−</mo><mi>log</mi><mfrac><mrow><mi>exp</mi><mo stretchy=\"false\">(</mo><mo>sim</mo><mo stretchy=\"false\">(</mo><msub><mi>z</mi><mi>i</mi></msub><mo>,</mo><msub><mi>z</mi><mi>j</mi></msub><mo stretchy=\"false\">)</mo><mo>/</mo><mi>τ</mi><mo stretchy=\"false\">)</mo></mrow><mrow><msub><mo>∑</mo><mrow><mi>k</mi><mo>≠</mo><mi>i</mi></mrow></msub><mi>exp</mi><mo stretchy=\"false\">(</mo><mo>sim</mo><mo stretchy=\"false\">(</mo><msub><mi>z</mi><mi>i</mi></msub><mo>,</mo><msub><mi>z</mi><mi>k</mi></msub><mo stretchy=\"false\">)</mo><mo>/</mo><mi>τ</mi><mo stretchy=\"false\">)</mo></mrow></mfrac></mrow></math>",
              "mathmlSource": "\\ell_i=-\\log\\frac{\\exp(\\operatorname{sim}(z_i,z_j)/\\tau)}{\\sum_{k\\ne i}\\exp(\\operatorname{sim}(z_i,z_k)/\\tau)}"
            }
          ],
          "worked": {
            "title": "损失究竟在奖励什么",
            "text": "如果候选集合含一个正样本和三个负样本，四者相似度完全相同，正确配对概率是 1/4，损失为 log 4。提高正样本分数并降低竞争分数，就会提高这个配对概率。"
          },
          "plain": [
            "对比学习把同一张图片的两种视图配成一对。模型学习把这对视图的向量拉近，同时提高它们相对其他候选的匹配分数。这样，数据本身就提供了训练目标。",
            "SimCLR 在编码器后加一个投影头，用投影后的向量计算对比损失。训练完成后，下游任务使用编码器的特征。温度参数控制模型多关注那些容易混淆的候选。"
          ]
        },
        {
          "title": "怎样知道预训练特征能否迁移？",
          "text": "冻结编码器，只训练一个线性头，能测试已有特征是否容易用于新任务；微调编码器则测试它能被新数据改造到什么程度。两类实验回答的问题不同。",
          "paragraphs": [
            "线性探测使用 ŷ=Wfθ(x)+b，只更新 W、b。若任务在现有表示里近似线性可分，小头就能获得较好效果。全量微调还会更新 θ，往往能适应更大的任务变化，但更依赖数据量、学习率和训练稳定性。比较模型时应控制标注量、头部结构与训练预算，否则编码器质量和额外训练投入会混在一起。",
            "视觉机器人可以分三层检查迁移：图像级识别衡量物体语义，点或 patch 对应衡量几何细节，闭环任务成功率衡量特征能否真正支持动作。前两层表现好也未必能直接推出第三层好，因为动作还受到坐标、延迟和示范覆盖影响。DINOv3 的 Gram anchoring 关注的正是长训练中局部特征关系的保持，与这些密集任务有关。"
          ],
          "equations": [
            {
              "latex": "\\hat y=Wf_\\theta(x)+b,\\qquad \\theta\\ \\text{fixed; optimize}\\ W,b",
              "plain": "ŷ=Wfθ(x)+b；线性探测固定 θ，仅优化 W、b",
              "terms": [
                {
                  "symbol": "θ",
                  "meaning": "预训练编码器参数"
                },
                {
                  "symbol": "W / b",
                  "meaning": "下游线性任务头的权重与偏置"
                },
                {
                  "symbol": "ŷ",
                  "meaning": "任务输出分数或回归结果"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"ŷ=Wfθ(x)+b；线性探测固定 θ，仅优化 W、b\"><mrow><mover accent=\"true\"><mi>y</mi><mo>^</mo></mover><mo>=</mo><mi>W</mi><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo>+</mo><mi>b</mi><mo>,</mo><mspace width=\"2em\" /><mi>θ</mi><mtext> </mtext><mtext>fixed; optimize</mtext><mtext> </mtext><mi>W</mi><mo>,</mo><mi>b</mi></mrow></math>",
              "mathmlSource": "\\hat y=Wf_\\theta(x)+b,\\qquad \\theta\\ \\text{fixed; optimize}\\ W,b"
            }
          ],
          "decision": {
            "title": "按任务比较",
            "text": "报告冻结特征与微调结果时应分别列出；检索、分类和密集预测使用各自指标。这样才能判断改进来自通用表征，还是来自更多任务数据和适配训练。"
          },
          "plain": [
            "先冻结编码器，只训练一个简单的任务头。如果这样就能取得好效果，说明已有特征已经保留了任务需要的信息；这个检查通常叫线性探测。",
            "再用同样的数据微调编码器，可以观察适配后的能力。分类、检索和像素预测各有对应指标。把冻结结果与微调结果分开报告，更容易看清模型的特征质量和适配收益。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "预训练数据",
          "text": "从大量样本学习共同结构"
        },
        {
          "label": "视觉编码器",
          "text": "生成全局向量与局部特征"
        },
        {
          "label": "任务适配",
          "text": "分类、检索、分割或控制"
        }
      ],
      "sources": [
        {
          "title": "CS231n · Transfer Learning",
          "url": "https://cs231n.github.io/transfer-learning/",
          "focus": "三种迁移方式：固定特征、微调、重新训练。"
        },
        {
          "title": "Meta · DINOv3",
          "url": "https://ai.meta.com/research/publications/dinov3/",
          "focus": "Abstract：通用视觉特征与 Gram anchoring 对密集特征的作用。"
        },
        {
          "title": "SimCLR · 原论文",
          "url": "https://arxiv.org/html/2002.05709v3",
          "focus": "第 2.1 节式 (1)：NT-Xent；第 2.3 节：冻结编码器的线性评估。"
        },
        {
          "title": "BYOL · 原论文",
          "url": "https://arxiv.org/html/2006.07733v3",
          "focus": "第 3 节：在线/目标网络、预测头、停止梯度与滑动平均更新。"
        }
      ],
      "connections": [
        "multimodal-alignment",
        "vla-handbook"
      ],
      "frontier": {
        "title": "DINOv3：让局部特征在长训练中保持质量",
        "text": "DINOv3 使用 Gram anchoring 约束特征间的关系，处理长时间训练中密集特征质量退化的问题。它连接的是局部空间表示与迁移能力。",
        "url": "https://ai.meta.com/research/publications/dinov3/",
        "date": "2025"
      },
      "flow": {
        "title": "SimCLR：从同一张图得到训练信号",
        "steps": [
          {
            "label": "生成两种视图",
            "input": "一张原始图片 x",
            "operation": "对同一张图分别执行裁剪、颜色变化等增强，得到一对相关视图。增强种类规定了希望特征能够忽略的输入变化。",
            "output": "匹配视图 x₁、x₂"
          },
          {
            "label": "共享编码器",
            "input": "两种视图 x₁、x₂",
            "operation": "把两张视图交给同一套参数的编码器。模型分别提取特征，既看到各自的画面，也通过共享权重学习共同的表示方式。",
            "output": "特征 h₁、h₂"
          },
          {
            "label": "投影与配对",
            "input": "特征 h + 同批候选",
            "operation": "投影头生成用于对比的向量。计算锚点与候选的相似度，再用归一化的分数判断哪一个候选来自同一张原图。",
            "output": "配对概率 → 对比损失"
          },
          {
            "label": "优化与复用",
            "input": "对比损失 + 编码器参数",
            "operation": "反向传播更新编码器和投影头。完成预训练后，编码器输出的特征可以连接分类、检索或其他下游任务的预测头。",
            "output": "预训练编码器 → 下游任务"
          }
        ],
        "caption": "这条流程展示 SimCLR；本篇再用迁移评估检查学到的表示。"
      },
      "figures": [
        {
          "id": "simclr",
          "file": "simclr.png",
          "sourceUrl": "https://arxiv.org/pdf/2002.05709v3",
          "paperTitle": "A Simple Framework for Contrastive Learning of Visual Representations",
          "authors": "Ting Chen、Simon Kornblith、Mohammad Norouzi、Geoffrey Hinton",
          "year": 2020,
          "figure": "Figure 2",
          "page": 2,
          "alt": "SimCLR 原图：一张图片经过两次随机增强产生两个视图，共享编码器 f 和投影头 g，得到用于对比学习的两个表示。",
          "reading": [
            "从底部的 x 开始：同一张图经过两次随机裁剪、颜色变化等增强，得到两个视图。",
            "沿两条支路向上：共享编码器 f 提取表示 h，再由投影头 g 得到用于计算对比损失的 z。",
            "顶部箭头让这两个视图的 z 更接近；批次中的其他图片提供对比对象。下游任务通常使用 h。"
          ],
          "guideIds": [
            "representation-learning"
          ],
          "width": 1801,
          "height": 1375,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/simclr.png"
        }
      ],
      "diagrams": [
        {
          "id": "dl-feature-space",
          "file": "dl-feature-space.svg",
          "guideId": "representation-learning",
          "sectionIndex": 0,
          "title": "把图片的位置画在表示空间里",
          "caption": "每个点代表一张图片的二维特征示意。任务相关的表示让同类样本更容易聚合，也更容易被后续模型区分。",
          "alt": "每个点代表一张图片的二维特征示意。任务相关的表示让同类样本更容易聚合，也更容易被后续模型区分。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-feature-space.svg"
        },
        {
          "id": "dl-two-views",
          "file": "dl-two-views.svg",
          "guideId": "representation-learning",
          "sectionIndex": 1,
          "title": "增强产生配对，训练调整表示",
          "caption": "两种视图来自同一张图片。对比训练提高它们的匹配度，同时利用其他图像保留区分能力。",
          "alt": "两种视图来自同一张图片。对比训练提高它们的匹配度，同时利用其他图像保留区分能力。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-two-views.svg"
        }
      ]
    }
  },
  {
    "id": "generalization-evaluation",
    "category": "dl",
    "title": "泛化、过拟合与可靠评估",
    "subtitle": "泛化指模型在新样本上继续有效。评估的核心是让测试条件接近实际使用，并把参数训练、模型选择与最终检验分开。",
    "lead": "泛化指模型在新样本上继续有效。评估的核心是让测试条件接近实际使用，并把参数训练、模型选择与最终检验分开。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "D2L · Generalization",
        "url": "https://d2l.ai/chapter_linear-regression/generalization.html",
        "focus": "Underfitting or Overfitting 与 Model Selection：训练误差、验证误差和容量。"
      },
      {
        "title": "D2L 中文 · 模型选择、欠拟合和过拟合",
        "url": "https://zh.d2l.ai/chapter_multilayer-perceptrons/underfit-overfit.html",
        "focus": "4.4.3–4.4.4：数据集划分、模型选择与多项式实验。"
      }
    ],
    "resourceIds": [
      "cs231n",
      "d2l",
      "udl"
    ],
    "knowledge": {
      "id": "generalization-evaluation",
      "category": "dl",
      "direction": "generalization",
      "title": "泛化、过拟合与可靠评估",
      "summary": "泛化指模型在新样本上继续有效。评估的核心是让测试条件接近实际使用，并把参数训练、模型选择与最终检验分开。",
      "essentials": [
        {
          "title": "怎样让测试真的代表新数据？",
          "text": "训练误差是在已见样本上的平均损失，泛化误差是在目标分布的新样本上的期望损失。一个测试集能否估计后者，取决于它是否真的独立，以及它与部署环境有多接近。",
          "paragraphs": [
            "训练集用于更新参数，验证集用于选择超参数和停止时机，测试集用于最终评估。均值方差归一化、缺失值填充和特征选择也会从数据学习统计量，应该只在训练部分拟合，再应用到验证或测试部分。否则即使神经网络没直接见过测试标签，预处理也可能把测试信息带入训练。",
            "相邻视频帧、同一人的多次记录、同一条机器人示范通常具有较强相关性。随机按帧划分容易把几乎相同的场景分到两边。若关心对新物体的能力，就按物体切分；关心对新环境的能力，就按场景切分；预测未来则需要时间顺序。切分单位实际上定义了“泛化到什么”。"
          ],
          "equations": [
            {
              "latex": "\\hat R_D(\\theta)=\\frac1N\\sum_{i=1}^{N}\\ell(f_\\theta(x_i),y_i),\\qquad R(\\theta)=\\mathbb E_{(x,y)\\sim P}[\\ell(f_\\theta(x),y)]",
              "plain": "R̂_D(θ)=Σℓ(fθ(xᵢ),yᵢ)/N；R(θ)=E_(x,y)∼P[ℓ(fθ(x),y)]",
              "terms": [
                {
                  "symbol": "R̂_D",
                  "meaning": "有限数据集上的经验风险"
                },
                {
                  "symbol": "R / P",
                  "meaning": "总体风险 / 希望模型服务的目标分布"
                },
                {
                  "symbol": "N",
                  "meaning": "评估样本数量；不等于独立场景数量"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"R̂_D(θ)=Σℓ(fθ(xᵢ),yᵢ)/N；R(θ)=E_(x,y)∼P[ℓ(fθ(x),y)]\"><mrow><msub><mover accent=\"true\"><mi>R</mi><mo>^</mo></mover><mi>D</mi></msub><mo stretchy=\"false\">(</mo><mi>θ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mfrac><mn>1</mn><mi>N</mi></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>N</mi></mrow></munderover><mi>ℓ</mi><mo stretchy=\"false\">(</mo><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>x</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><msub><mi>y</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><mi>R</mi><mo stretchy=\"false\">(</mo><mi>θ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mo stretchy=\"false\">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy=\"false\">)</mo><mi>~</mi><mi>P</mi></mrow></msub><mo stretchy=\"false\">[</mo><mi>ℓ</mi><mo stretchy=\"false\">(</mo><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mi>y</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">]</mo></mrow></math>",
              "mathmlSource": "\\hat R_D(\\theta)=\\frac1N\\sum_{i=1}^{N}\\ell(f_\\theta(x_i),y_i),\\qquad R(\\theta)=\\mathbb E_{(x,y)\\sim P}[\\ell(f_\\theta(x),y)]"
            }
          ],
          "worked": {
            "title": "视频为什么容易高估效果",
            "text": "一段 10 秒视频按 30 Hz 采样有 300 帧，但并不代表 300 个独立场景。若按帧随机切分，测试帧两侧可能都是训练帧。按完整视频划分后，测到的才更接近对新拍摄序列的适应能力。"
          },
          "plain": [
            "先按实际应用划分数据：想测试新物体，就按物体分组；想测试新场景，就把完整场景留出。同一段视频的相邻帧通常很相似，应放在同一个集合里。",
            "训练集用于更新参数，验证集用于选择设置，测试集用于最终评估。归一化等预处理也从训练集计算统计量，然后把同一套处理应用到其余数据。"
          ]
        },
        {
          "title": "训练越来越好，为什么测试会变差？",
          "text": "训练损失下降说明模型更适应训练目标；验证损失是否同步下降，决定这种适应有没有迁移到新样本。训练与验证曲线必须放在一起解释。",
          "paragraphs": [
            "两者都很高，可能是优化未完成、特征不足、标签有问题或模型能力不够。训练低而验证高，说明存在明显泛化差距，还要进一步检查分布是否一致。权重衰减偏好较小参数，数据增强引入任务允许的变化，早停选择验证表现较好的训练时刻，它们约束模型的方式不同，应对应具体问题使用。",
            "以 L2 正则化为例，把 λ‖θ‖²/2 加到训练损失中，梯度多出 λθ；对普通 SGD，更新等价于先把参数乘 1−ηλ 再走数据梯度。对于 Adam，直接把 L2 加进梯度与 AdamW 的解耦权重衰减采用不同更新规则，因为前者也进入自适应矩估计。训练日志应保留验证损失，而非只记录加了正则项的训练总损失。"
          ],
          "equations": [
            {
              "latex": "\\mathcal L_{\\rm reg}=\\mathcal L_{\\rm data}+\\frac\\lambda2\\|\\theta\\|_2^2,\\qquad \\theta_{t+1}=(1-\\eta\\lambda)\\theta_t-\\eta\\nabla\\mathcal L_{\\rm data}(\\theta_t)",
              "plain": "L_reg=L_data+λ‖θ‖²/2；普通 SGD 下 θₜ₊₁=(1−ηλ)θₜ−η∇L_data(θₜ)",
              "terms": [
                {
                  "symbol": "λ",
                  "meaning": "正则化强度"
                },
                {
                  "symbol": "η",
                  "meaning": "SGD 学习率"
                },
                {
                  "symbol": "θ",
                  "meaning": "应用该正则项的参数集合"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_reg=L_data+λ‖θ‖²/2；普通 SGD 下 θₜ₊₁=(1−ηλ)θₜ−η∇L_data(θₜ)\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">g</mi></mrow></msub><mo>=</mo><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi></mrow></msub><mo>+</mo><mfrac><mi>λ</mi><mn>2</mn></mfrac><mo fence=\"false\" stretchy=\"false\">‖</mo><mi>θ</mi><msubsup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn><mn>2</mn></msubsup><mo>,</mo><mspace width=\"2em\" /><msub><mi>θ</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>η</mi><mi>λ</mi><mo stretchy=\"false\">)</mo><msub><mi>θ</mi><mi>t</mi></msub><mo>−</mo><mi>η</mi><mo>∇</mo><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi></mrow></msub><mo stretchy=\"false\">(</mo><msub><mi>θ</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
              "mathmlSource": "\\mathcal L_{\\rm reg}=\\mathcal L_{\\rm data}+\\frac\\lambda2\\|\\theta\\|_2^2,\\qquad \\theta_{t+1}=(1-\\eta\\lambda)\\theta_t-\\eta\\nabla\\mathcal L_{\\rm data}(\\theta_t)"
            }
          ],
          "decision": {
            "title": "验证集也会被过度使用",
            "text": "反复尝试大量设置并只保留最佳验证结果，会逐渐适应验证集。数据少时可用交叉验证估计选择的稳定性；调参流程很复杂时，用外层划分评估整个选择过程。"
          },
          "plain": [
            "模型可能记住训练数据里的细节，遇到新样本却用不上。把训练和验证曲线一起看：两边都差时检查数据与优化；训练好、验证差时，重点检查泛化差距和分布变化。",
            "数据增强增加任务允许的变化，权重衰减约束参数，早停控制训练时间。选择哪一种方法，要对应已经观察到的问题，再通过验证集检查改动的效果。"
          ]
        },
        {
          "title": "为什么一个准确率还不够？",
          "text": "准确率把所有样本加在一起计算。类别不平衡、任务难度不均或不同失败代价存在时，需要把指标分解，才能看见模型在哪些条件下失效。",
          "paragraphs": [
            "精确率回答“预测为正的样本中，有多少是真的”，召回率回答“真正的正样本中，找回了多少”。改变分类阈值会同时改变二者，F1 是它们的调和平均。微平均先汇总所有样本，宏平均先计算每类指标再等权平均；前者更受大类别影响，后者更强调各类别的平均表现。",
            "机器人任务还应按场景、物体和初始状态报告成功率，并保持每个条件的试验定义一致。若各次试验可近似看成独立 Bernoulli 事件，成功率标准误约为 √[p̂(1−p̂)/n]。同一场景重复很多次不能完全替代更多独立场景；样本少或成功率接近边界时，应用二项分布区间等更合适的估计方法。"
          ],
          "equations": [
            {
              "latex": "P=\\frac{TP}{TP+FP},\\quad R=\\frac{TP}{TP+FN},\\quad F_1=\\frac{2PR}{P+R}",
              "plain": "精确率 P=TP/(TP+FP)；召回率 R=TP/(TP+FN)；F1=2PR/(P+R)",
              "terms": [
                {
                  "symbol": "TP",
                  "meaning": "真正例：正确识别出的正样本"
                },
                {
                  "symbol": "FP / FN",
                  "meaning": "假正例 / 假负例"
                },
                {
                  "symbol": "P / R",
                  "meaning": "本节指精确率 / 召回率；与前文分布 P 的记号分开使用"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"精确率 P=TP/(TP+FP)；召回率 R=TP/(TP+FN)；F1=2PR/(P+R)\"><mrow><mi>P</mi><mo>=</mo><mfrac><mrow><mi>T</mi><mi>P</mi></mrow><mrow><mi>T</mi><mi>P</mi><mo>+</mo><mi>F</mi><mi>P</mi></mrow></mfrac><mo>,</mo><mspace width=\"1em\" /><mi>R</mi><mo>=</mo><mfrac><mrow><mi>T</mi><mi>P</mi></mrow><mrow><mi>T</mi><mi>P</mi><mo>+</mo><mi>F</mi><mi>N</mi></mrow></mfrac><mo>,</mo><mspace width=\"1em\" /><msub><mi>F</mi><mn>1</mn></msub><mo>=</mo><mfrac><mrow><mn>2</mn><mi>P</mi><mi>R</mi></mrow><mrow><mi>P</mi><mo>+</mo><mi>R</mi></mrow></mfrac></mrow></math>",
              "mathmlSource": "P=\\frac{TP}{TP+FP},\\quad R=\\frac{TP}{TP+FN},\\quad F_1=\\frac{2PR}{P+R}"
            }
          ],
          "worked": {
            "title": "为什么 99% 准确率可能没有识别能力",
            "text": "1000 个样本中只有 10 个正类，全部预测为负类就有 99% 准确率，但正类召回率是 0。若系统目标恰好是找出这 10 个样本，总准确率便掩盖了任务失败。"
          },
          "plain": [
            "类别数量差很多时，模型可能只认大类别就获得高准确率。精确率看预测为正的结果有多准，召回率看真正的正例找回了多少；两者一起揭示错误类型。",
            "机器人还要按任务、场景与物体统计成功率，并记录尝试次数。同样是八成成功，五次试验和五百次试验提供的证据强度不同，结果应连同样本量一起报告。"
          ]
        }
      ],
      "diagram": [],
      "sources": [
        {
          "title": "D2L · Generalization",
          "url": "https://d2l.ai/chapter_linear-regression/generalization.html",
          "focus": "Underfitting or Overfitting 与 Model Selection：训练误差、验证误差和容量。"
        },
        {
          "title": "D2L 中文 · 模型选择、欠拟合和过拟合",
          "url": "https://zh.d2l.ai/chapter_multilayer-perceptrons/underfit-overfit.html",
          "focus": "4.4.3–4.4.4：数据集划分、模型选择与多项式实验。"
        },
        {
          "title": "scikit-learn · Cross-validation",
          "url": "https://scikit-learn.org/stable/modules/cross_validation.html",
          "focus": "模型选择与 grouped data：分组切分、独立测试与交叉验证的职责。"
        },
        {
          "title": "AdamW · Decoupled Weight Decay",
          "url": "https://arxiv.org/abs/1711.05101",
          "focus": "第 2 节：普通 SGD 的 L2 等价关系与自适应优化器中解耦衰减的区别。"
        }
      ],
      "connections": [
        "gradient-training",
        "robot-reinforcement"
      ],
      "comparison": {
        "headers": [
          "数据划分",
          "用途",
          "会影响参数或模型选择吗"
        ],
        "rows": [
          [
            "训练集",
            "更新模型参数",
            "直接影响"
          ],
          [
            "验证集",
            "选择结构、超参数与训练轮次",
            "间接影响"
          ],
          [
            "测试集",
            "一次最终评估",
            "保持独立"
          ]
        ]
      },
      "flow": {
        "title": "从数据划分到一次独立评估",
        "steps": [
          {
            "label": "按场景切分",
            "input": "原始样本 + 分组标识",
            "operation": "先明确要推广到哪种新情况，再按用户、物体、视频或时间划分。把高度相关的样本放在同一组，让留出的数据对应真实的新条件。",
            "output": "训练集 / 验证集 / 测试集"
          },
          {
            "label": "训练模型",
            "input": "训练集 + 初始参数",
            "operation": "只用训练数据拟合预处理统计量和模型参数。记录训练目标与损失，保留能够复现这次训练的数据版本和参数设置。",
            "output": "候选模型 → 验证集"
          },
          {
            "label": "选择设置",
            "input": "候选模型 + 验证指标",
            "operation": "比较结构、超参数或训练轮次，选定一套方案。验证集参与这次选择，因此最终成绩由另外留出的测试集来估计。",
            "output": "固定模型与评估方案"
          },
          {
            "label": "报告表现",
            "input": "固定模型 + 留出测试数据",
            "operation": "按事先选好的指标计算结果，并按关键场景拆分。样本量、成功率和错误类型共同说明模型能在哪些条件下有效工作。",
            "output": "总体指标 + 分组结果"
          }
        ],
        "caption": "验证参与模型选择；测试估计选定方案在独立数据上的表现。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "dl-group-split",
          "file": "dl-group-split.svg",
          "guideId": "generalization-evaluation",
          "sectionIndex": 0,
          "title": "按希望检验的泛化单位划分",
          "caption": "图中按场景分组：训练、验证和测试各使用不同场景。若目标是新物体，则应改用物体作为分组单位。",
          "alt": "图中按场景分组：训练、验证和测试各使用不同场景。若目标是新物体，则应改用物体作为分组单位。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-group-split.svg"
        },
        {
          "id": "dl-generalization-curves",
          "file": "dl-generalization-curves.svg",
          "guideId": "generalization-evaluation",
          "sectionIndex": 1,
          "title": "两条损失曲线揭示过拟合",
          "caption": "蓝线衡量训练数据拟合，橙线衡量验证集表现。验证损失上升时，可以调整正则化、数据或停止时机。",
          "alt": "蓝线衡量训练数据拟合，橙线衡量验证集表现。验证损失上升时，可以调整正则化、数据或停止时机。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/dl-generalization-curves.svg"
        }
      ]
    }
  },
  {
    "id": "coordinate-transforms",
    "category": "robotics",
    "title": "坐标变换：把相机里的点交给机械臂",
    "subtitle": "从旋转矩阵到 base → gripper → camera 的完整计算",
    "lead": "相机说物体在前方 50 cm，机械臂需要的却是基座下的目标位置。把这两个数接起来，靠的是明确的坐标系、变换方向和矩阵乘法。这里用一个可以手算的例子，把整条链跑通。",
    "level": "基础",
    "prerequisites": "三维向量、矩阵乘法；Python 与 NumPy 的数组操作。",
    "objectives": [
      "读懂 T_ab 的方向与单位",
      "组合基座、工具和相机的变换",
      "用往返计算验证一条坐标链"
    ],
    "sections": [
      {
        "title": "1 · 先给每个坐标系一个名字",
        "paragraphs": [
          "设 b 是机械臂基座，g 是夹爪，c 是相机。全文使用列向量，T_ab 表示“把 b 系表达的坐标转换到 a 系”。下标右边是输入、左边是输出，所以 p_b = T_bc p_c。这里两处 b 含义一致：它就是基座坐标系。写代码时保留 T_bg、T_gc 这样的名字，比使用 pose1、pose2 更容易检查。",
          "三维点写成 [x,y,z,1]ᵀ，最后的 1 让平移参与计算；方向向量写成 [dx,dy,dz,0]ᵀ，平移就不起作用。长度统一用米，角度进入 sin、cos 前统一换成弧度。"
        ],
        "formula": "T_ab = [[R_ab, t_ab], [0 0 0, 1]]；p_a = R_ab p_b + t_ab"
      },
      {
        "title": "2 · 把旋转和平移分别看清楚",
        "paragraphs": [
          "R_ab 的三列，是 b 系的 x、y、z 轴在 a 系里的方向；t_ab 是 b 系原点在 a 系的位置。设夹爪相对基座绕 z 轴转了 +90°，夹爪原点在 [0.4,0.2,0.3] m。夹爪里的 +x 就朝向基座的 +y，夹爪里的 +y 朝向基座的 −x。",
          "因此局部点 [0.1,0,0] 会先变成基座方向 [0,0.1,0]，再加上夹爪原点，得到 [0.4,0.3,0.3]。这也是最简单的方向检查：分别代入三个单位轴，看是否符合你画出的坐标架。"
        ],
        "formula": "R_bg = [[0,−1,0],[1,0,0],[0,0,1]]；t_bg = [0.4,0.2,0.3]ᵀ"
      },
      {
        "title": "3 · 沿着坐标链组合",
        "paragraphs": [
          "相机固定在夹爪上，轴方向与夹爪一致，原点位于夹爪坐标 [0.05,0,0.1] m；这就是 T_gc。相机测得点 p_c=[0.1,0.02,0.5] m。先变到夹爪，得到 [0.15,0.02,0.6]；再旋转到基座方向并平移，得到 [0.38,0.35,0.9] m。",
          "连乘时，中间相邻的坐标名字要能对上：T_bg T_gc = T_bc。乘积不是把两个平移直接相加，因为相机安装偏移是沿夹爪轴定义的。此例相机的 +x 安装偏移最终增加的是基座的 y。"
        ],
        "formula": "T_bc = T_bg T_gc；t_bc = R_bg t_gc + t_bg"
      },
      {
        "title": "4 · 直接运行这条坐标链",
        "paragraphs": [
          "安装 NumPy 后运行下面的完整脚本。inverse 使用刚体变换的结构直接求逆；两条断言分别核对手算结果和正逆变换。先看到预期输出，再把安装偏移和物体坐标改成自己的数据。"
        ],
        "code": "import numpy as np\n\ndef T(R, p):\n    out = np.eye(4)\n    out[:3, :3], out[:3, 3] = R, p\n    return out\n\ndef inverse(H):\n    R, p = H[:3, :3], H[:3, 3]\n    return T(R.T, -R.T @ p)\n\nR_bg = np.array([[0., -1., 0.], [1., 0., 0.], [0., 0., 1.]])\nT_bg = T(R_bg, [0.4, 0.2, 0.3])\nT_gc = T(np.eye(3), [0.05, 0., 0.1])\np_c = np.array([0.1, 0.02, 0.5, 1.])\nT_bc = T_bg @ T_gc\np_b = T_bc @ p_c\nprint(\"base point:\", np.round(p_b[:3], 6))\nprint(\"back to camera:\", np.round((inverse(T_bc) @ p_b)[:3], 6))\nprint(\"rotation determinant:\", np.linalg.det(T_bc[:3, :3]))\nassert np.allclose(p_b[:3], [0.38, 0.35, 0.9])\nassert np.allclose(inverse(T_bc) @ T_bc, np.eye(4))\n",
        "codeLanguage": "python",
        "expected": "base point: [0.38 0.35 0.9 ]\nback to camera: [0.1  0.02 0.5 ]\nrotation determinant: 1.0"
      },
      {
        "title": "5 · 用几何约束定位错误",
        "paragraphs": [
          "反向变换既要转置旋转，也要把平移旋转回去；只给 t 加负号会在坐标轴不对齐时出错。实际数据可逐项检查 RᵀR≈I、det(R)≈1、最后一行是否为 [0,0,0,1]。若机器人报告毫米，把整个平移向量除以 1000；不要只改其中一个坐标。",
          "再做一次物理检查：把相机前方的一点变到基座，画出它和相机原点。点应沿相机光轴前伸。往返误差接近零只能证明计算自洽，轴方向画错时也可能自洽，因此还要和实际安装方向对照。"
        ],
        "formula": "T_ab⁻¹ = T_ba = [[R_abᵀ, −R_abᵀ t_ab],[0 0 0,1]]"
      },
      {
        "title": "6 · 接到抓取与学习策略中",
        "paragraphs": [
          "深度图反投影得到的是相机坐标点，机器人控制通常使用基座坐标或工具坐标。记录数据时，把位置、姿态、坐标系名与单位放在一起；学习策略输出动作增量时，同样写清它沿哪套轴变化。比如“向右移动 2 cm”在相机和夹爪坐标中可能指向不同方向。",
          "读 Modern Robotics 的齐次变换一节时，重点对照它的下标消去规则；再看 MIT 的 pick and place，把物体、夹爪与世界坐标连成一条链。你现在可以自己算出每一步，不必把变换矩阵当成黑箱。"
        ]
      }
    ],
    "exercise": {
      "question": "保持脚本中的安装关系，把相机点改为 [0,0,1] m。基座下的坐标是多少？相机坐标的 +x 方向在基座中朝哪边？",
      "answer": "先变到夹爪：[0.05,0,1.1]；旋转后得到 [0,0.05,1.1]，加上基座中的夹爪位置，结果为 [0.4,0.25,1.4] m。相机 +x 经 R_bg 变为 [0,1,0]，也就是基座 +y。"
    },
    "sources": [
      {
        "title": "Modern Robotics · 3.3.1 齐次变换",
        "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/"
      },
      {
        "title": "MIT Robotic Manipulation · Basic Pick and Place",
        "url": "https://manipulation.mit.edu/pick.html"
      }
    ],
    "resourceIds": [
      "modern-rigid-transforms",
      "mit-pose-estimation"
    ],
    "taskTitle": "把相机测得的物体坐标，转换到机械臂基座",
    "quickSteps": [
      {
        "title": "填入三个已知量",
        "text": "夹爪在基座中绕 z 转 90°，位置 [0.4,0.2,0.3] m；相机相对夹爪偏移 [0.05,0,0.1] m；物体在相机中为 [0.1,0.02,0.5] m。"
      },
      {
        "title": "按方向连乘",
        "text": "用 T_bg @ T_gc 得到相机到基座的变换，再乘物体的齐次坐标。下方脚本已填好这些值，直接运行。"
      },
      {
        "title": "对照输出，再改一个值",
        "text": "base point 应为 [0.38,0.35,0.9]。把物体改为 [0,0,1]，预测结果后再运行，展开自测可核对答案。"
      }
    ],
    "quickResult": "基座坐标 [0.38,0.35,0.9] m；反向变换恢复相机坐标 [0.1,0.02,0.5] m。",
    "track": "foundation",
    "knowledge": {
      "id": "coordinate-transforms",
      "category": "robotics",
      "direction": "geometry",
      "title": "坐标系与刚体变换",
      "summary": "坐标描述一个点相对哪套轴的位置；刚体变换把同一几何对象在不同坐标系中的表达连接起来。",
      "essentials": [
        {
          "title": "同一个物体为什么会有不同坐标？",
          "text": "同一个点在不同参考系里有不同坐标；旋转矩阵连接轴方向，平移向量连接原点。",
          "paragraphs": [
            "设物体坐标系为 b，参考坐标系为 a。把 b 的三根单位轴分别写成 a 系中的三维列向量，再并排放进矩阵，就得到了 R_ab。点在 b 系的三个坐标，正是沿这三根轴走的距离，所以矩阵乘法就是三根轴按坐标加权相加。最后加上 b 原点在 a 中的位置 t_ab，才得到点在 a 中的完整位置。",
            "刚体旋转不改变长度和夹角，因此矩阵的三列必须互相垂直、各自长度为一，也就是 RᵀR=I。右手坐标系还要求行列式为正一，排除镜像反射。这解释了旋转的逆为什么等于转置，而不是一条需要死记的技巧。检查实测矩阵时，正交性与行列式同时成立，才符合旋转的几何含义。"
          ],
          "equation": {
            "latex": "\\begin{gathered}{}^a p=R_{ab}{}^b p+t_{ab},\\quad R_{ab}^{\\mathsf T}R_{ab}=I,\\quad \\det R_{ab}=1\\end{gathered}",
            "plain": "p_a = R_ab p_b + t_ab；R_abᵀR_ab = I；det(R_ab) = 1",
            "terms": [
              {
                "symbol": "p_a / p_b",
                "meaning": "同一点分别在 a、b 坐标系中的三维坐标"
              },
              {
                "symbol": "R_ab",
                "meaning": "将 b 系方向转换到 a 系的旋转矩阵"
              },
              {
                "symbol": "t_ab",
                "meaning": "b 系原点在 a 系中的位置，单位与点坐标一致"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"p_a = R_ab p_b + t_ab；R_abᵀR_ab = I；det(R_ab) = 1\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msup><mrow /><mi>a</mi></msup><mi>p</mi><mo>=</mo><msub><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><msup><mrow /><mi>b</mi></msup><mi>p</mi><mo>+</mo><msub><mi>t</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><mo>,</mo><mspace width=\"1em\" /><msubsup><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msubsup><msub><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><mo>=</mo><mi>I</mi><mo>,</mo><mspace width=\"1em\" /><mo movablelimits=\"true\">det</mo><msub><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><mo>=</mo><mn>1</mn></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}{}^a p=R_{ab}{}^b p+t_{ab},\\quad R_{ab}^{\\mathsf T}R_{ab}=I,\\quad \\det R_{ab}=1\\end{gathered}"
          },
          "worked": {
            "title": "沿一根轴检查方向",
            "text": "若 R_ab 绕 z 旋转 +90°，其第一列为 [0,1,0]ᵀ，因此 b 系的 +x 方向在 a 系中朝 +y；这比只检查矩阵尺寸更能发现轴方向错误。"
          },
          "plain": [
            "相机从镜头出发描述物体，机械臂从基座出发描述物体。两者的原点和轴方向不同，同一个位置便得到不同数字。坐标变换把这些数字换到同一套参考系中，让视觉与机械臂使用同一种位置表达。",
            "旋转矩阵记录一套坐标轴在另一套坐标轴里的朝向，平移向量记录两个原点的位置关系。先把点沿各轴的距离转成新的方向，再加上原点偏移，就得到它在新参考系中的位置。"
          ]
        },
        {
          "title": "点的位置怎样沿坐标链逐步转换？",
          "text": "点受平移影响，方向不受平移影响；齐次坐标用最后一位把两者区分开。",
          "paragraphs": [
            "把三维点补成 [x,y,z,1]ᵀ，四乘四矩阵右上角的平移就会被加进去。方向向量则补零：它只描述朝哪边、长度多少，并没有一个需要移动的原点，所以平移项自动消失。比如相机光轴的方向应用旋转，光轴上一个具体点的位置才应用完整变换。这一区别也能避免把法向量当作点来平移。",
            "设相机为 c，夹爪为 b，基座为 a。先算 p_b=R_bc p_c+t_bc，再代入 p_a 的表达式，得到旋转连乘 R_abR_bc，而平移变成 R_abt_bc+t_ab。安装偏移必须先转到基座方向，才能和基座中的平移相加。T_abT_bc 的中间下标相接，就是这次代入过程的记号；交换顺序通常代表另一条几何关系。偏移向量不能脱离它所依附的参考系单独相加。"
          ],
          "equation": {
            "latex": "\\begin{gathered}T_{ab}=\\begin{bmatrix}R_{ab}&t_{ab}\\\\0^{\\mathsf T}&1\\end{bmatrix},\\quad T_{ab}\\begin{bmatrix}p_b\\\\1\\end{bmatrix}=\\begin{bmatrix}p_a\\\\1\\end{bmatrix},\\quad T_{ab}\\begin{bmatrix}v_b\\\\0\\end{bmatrix}=\\begin{bmatrix}R_{ab}v_b\\\\0\\end{bmatrix}\\\\ T_{ac}=T_{ab}T_{bc},\\quad t_{ac}=R_{ab}t_{bc}+t_{ab}\\end{gathered}",
            "plain": "点：[p_b;1] → [R_ab p_b+t_ab;1]；方向：[v_b;0] → [R_ab v_b;0]\nT_ac=T_ab T_bc；t_ac=R_ab t_bc+t_ab",
            "terms": [
              {
                "symbol": "T_ab",
                "meaning": "把 b 系坐标转换到 a 系的齐次变换"
              },
              {
                "symbol": "v_b",
                "meaning": "在 b 系表示的方向向量"
              },
              {
                "symbol": "T_bc",
                "meaning": "把 c 系坐标转换到 b 系的安装变换"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"点：[p_b;1] → [R_ab p_b+t_ab;1]；方向：[v_b;0] → [R_ab v_b;0]&#10;T_ac=T_ab T_bc；t_ac=R_ab t_bc+t_ab\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub></mtd><mtd><msub><mi>t</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub></mtd></mtr><mtr><mtd><msup><mn>0</mn><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup></mtd><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><mo>[</mo><mtable><mtr><mtd><msub><mi>p</mi><mi>b</mi></msub></mtd></mtr><mtr><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>p</mi><mi>a</mi></msub></mtd></mtr><mtr><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><mo>[</mo><mtable><mtr><mtd><msub><mi>v</mi><mi>b</mi></msub></mtd></mtr><mtr><mtd><mn>0</mn></mtd></mtr></mtable><mo>]</mo><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><msub><mi>v</mi><mi>b</mi></msub></mtd></mtr><mtr><mtd><mn>0</mn></mtd></mtr></mtable><mo>]</mo></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mi>T</mi><mrow><mi>a</mi><mi>c</mi></mrow></msub><mo>=</mo><msub><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><msub><mi>T</mi><mrow><mi>b</mi><mi>c</mi></mrow></msub><mo>,</mo><mspace width=\"1em\" /><msub><mi>t</mi><mrow><mi>a</mi><mi>c</mi></mrow></msub><mo>=</mo><msub><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><msub><mi>t</mi><mrow><mi>b</mi><mi>c</mi></mrow></msub><mo>+</mo><msub><mi>t</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}T_{ab}=\\begin{bmatrix}R_{ab}&t_{ab}\\\\0^{\\mathsf T}&1\\end{bmatrix},\\quad T_{ab}\\begin{bmatrix}p_b\\\\1\\end{bmatrix}=\\begin{bmatrix}p_a\\\\1\\end{bmatrix},\\quad T_{ab}\\begin{bmatrix}v_b\\\\0\\end{bmatrix}=\\begin{bmatrix}R_{ab}v_b\\\\0\\end{bmatrix}\\\\ T_{ac}=T_{ab}T_{bc},\\quad t_{ac}=R_{ab}t_{bc}+t_{ab}\\end{gathered}"
          },
          "plain": [
            "相机固定在夹爪上时，可以先把相机里的点转到夹爪，再用机械臂当前姿态转到基座。每一步都接收前一步的坐标，转换方向依次相接，这就是多个变换矩阵按顺序相乘的含义。",
            "齐次坐标是在三维坐标后补一位，让旋转和平移能合成一次矩阵乘法。点补一，方向补零：点有具体位置，会受原点偏移影响；方向描述轴朝哪里，经过变换时只随坐标轴旋转。"
          ]
        },
        {
          "title": "反向变换怎样把点送回原参考系？",
          "text": "反向变换既要撤销平移，也要把结果转回原来的坐标轴。",
          "paragraphs": [
            "从 p_a=R_abp_b+t_ab 解出 p_b，先减去 t_ab，再左乘 R_ab 的转置，因此逆变换的平移是 −R_abᵀt_ab。只给平移取负，相当于仍用原来参考系的轴表达它，旋转不为零时就会出错。同样，整条链求逆必须倒序：先撤销最后到达的参考系，再撤销前面的安装关系，不能保留原乘法次序，本质上就是把函数复合的顺序倒转。",
            "代码中的正逆往返只能证明两个函数彼此匹配，不能单独证明它们对应真实安装。要同时检查一个已知点和一根已知方向：把相机原点变到基座，应落在实际镜头位置；把相机光轴旋转到基座，应指向镜头面对的方向。长度单位在链条中统一为米，角度在三角函数中用弧度，才能让这些几何检查有实际含义。"
          ],
          "equation": {
            "latex": "\\begin{gathered}T_{ab}^{-1}=T_{ba}=\\begin{bmatrix}R_{ab}^{\\mathsf T}&-R_{ab}^{\\mathsf T}t_{ab}\\\\0^{\\mathsf T}&1\\end{bmatrix},\\qquad (T_{ab}T_{bc})^{-1}=T_{bc}^{-1}T_{ab}^{-1}\\end{gathered}",
            "plain": "T_ab⁻¹ = [R_abᵀ, −R_abᵀt_ab; 0,1]；(T_ab T_bc)⁻¹ = T_bc⁻¹ T_ab⁻¹",
            "terms": [
              {
                "symbol": "T_ab⁻¹",
                "meaning": "撤销原来的坐标变换，输入与输出参考系互换"
              },
              {
                "symbol": "−R_abᵀt_ab",
                "meaning": "a 系原点在 b 系中的位置"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"T_ab⁻¹ = [R_abᵀ, −R_abᵀt_ab; 0,1]；(T_ab T_bc)⁻¹ = T_bc⁻¹ T_ab⁻¹\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msubsup><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><mo>=</mo><msub><mi>T</mi><mrow><mi>b</mi><mi>a</mi></mrow></msub><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msubsup><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msubsup></mtd><mtd><mo>−</mo><msubsup><mi>R</mi><mrow><mi>a</mi><mi>b</mi></mrow><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msubsup><msub><mi>t</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub></mtd></mtr><mtr><mtd><msup><mn>0</mn><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup></mtd><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo><mo>,</mo><mspace width=\"2em\" /><mo stretchy=\"false\">(</mo><msub><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow></msub><msub><mi>T</mi><mrow><mi>b</mi><mi>c</mi></mrow></msub><msup><mo stretchy=\"false\">)</mo><mrow><mo>−</mo><mn>1</mn></mrow></msup><mo>=</mo><msubsup><mi>T</mi><mrow><mi>b</mi><mi>c</mi></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><msubsup><mi>T</mi><mrow><mi>a</mi><mi>b</mi></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msubsup></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}T_{ab}^{-1}=T_{ba}=\\begin{bmatrix}R_{ab}^{\\mathsf T}&-R_{ab}^{\\mathsf T}t_{ab}\\\\0^{\\mathsf T}&1\\end{bmatrix},\\qquad (T_{ab}T_{bc})^{-1}=T_{bc}^{-1}T_{ab}^{-1}\\end{gathered}"
          },
          "worked": {
            "title": "对照已运行的坐标链",
            "text": "夹爪绕基座 z 轴转 90°，位于 [0.4,0.2,0.3] m；相机安装偏移 [0.05,0,0.1] m。相机点 [0.1,0.02,0.5] 先成为夹爪点 [0.15,0.02,0.6]，再成为基座点 [0.38,0.35,0.9] m。"
          },
          "plain": [
            "回到原参考系时，先撤销原点偏移，再把轴方向转回去。旋转矩阵的逆等于转置，因为旋转保持轴的长度和夹角；平移也要一起转回原来的轴，整条变换链则按相反顺序撤销。",
            "正向转换后再转回来，点应恢复原坐标。再将相机原点和光轴转到基座，分别对照镜头的实际位置与朝向。这样既检查了矩阵计算，也把计算中的参考系对应到真实安装关系。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "相机坐标 p_c",
          "text": "视觉系统描述的物体位置"
        },
        {
          "label": "安装变换 T_gc",
          "text": "相机坐标 → 夹爪坐标"
        },
        {
          "label": "机器人位姿 T_bg",
          "text": "夹爪坐标 → 基座坐标"
        },
        {
          "label": "基座坐标 p_b",
          "text": "p_b = T_bg T_gc p_c"
        }
      ],
      "connections": [
        "forward-kinematics",
        "hand-eye-calibration"
      ],
      "sources": [
        {
          "title": "Modern Robotics · 3.3.1",
          "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/",
          "focus": "齐次变换的几何意义、下标消去与逆变换。"
        },
        {
          "title": "MIT Manipulation · Basic Pick and Place",
          "url": "https://manipulation.mit.edu/pick.html",
          "focus": "物体、夹爪与世界坐标之间的位姿表达。"
        }
      ],
      "examplePurpose": "现有代码用同一个点的正向与反向变换，展示坐标链的乘法顺序和刚体逆变换。",
      "flow": {
        "title": "相机中的物体点怎样到达机械臂基座",
        "steps": [
          {
            "label": "相机空间点",
            "input": "p_c：相机系三维点，单位 m",
            "operation": "读取视觉系统提供的三维点，明确它使用相机坐标轴和米制单位。再在点坐标末尾补一，使后续矩阵能够同时处理坐标轴旋转与原点之间的平移。",
            "output": "[p_c;1]：4×1 齐次点 → 相机安装变换"
          },
          {
            "label": "转到夹爪",
            "input": "[p_c;1] 与 T_gc：相机→夹爪，4×4",
            "operation": "使用相机相对夹爪的固定安装关系，先把点的方向分量转到夹爪轴，再加上相机原点在夹爪中的位置。得到的仍是同一个物体点，只是改用夹爪坐标描述。",
            "output": "[p_g;1]：夹爪系 4×1 点 → 机器人当前位姿"
          },
          {
            "label": "转到基座",
            "input": "[p_g;1] 与 T_bg：夹爪→基座，4×4",
            "operation": "读取该次观测对应的机器人位姿，把夹爪中的点继续旋转和平移到基座。相机安装关系保持固定，夹爪相对基座的关系则随关节状态变化。",
            "output": "[p_b;1]：基座系 4×1 点 → 任务位置"
          },
          {
            "label": "形成任务位置",
            "input": "[p_b;1]：同一物体的基座坐标",
            "operation": "取结果的前三个分量，保留基座坐标系和长度单位，作为物体的任务位置。它现在可以与同一基座下的工具位置比较，交给后续运动求解使用。",
            "output": "p_b：基座系三维目标位置 → IK 或任务计算"
          }
        ],
        "caption": "点沿相机→夹爪→基座传递；齐次列向量满足 [p_b;1] = T_bg T_gc [p_c;1]。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "robot-coordinate-frames",
          "file": "robot-coordinate-frames.svg",
          "guideId": "coordinate-transforms",
          "sectionIndex": 0,
          "title": "同一点的两套坐标",
          "caption": "从两个原点分别指向橙色物体点，就得到两套坐标中的位置向量。",
          "alt": "一个固定物体点同时由基座和旋转后的相机坐标系描述，两根位置向量起点不同。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-coordinate-frames.svg"
        },
        {
          "id": "robot-coordinate-compose",
          "file": "robot-coordinate-compose.svg",
          "guideId": "coordinate-transforms",
          "sectionIndex": 1,
          "title": "旋转与平移的向量关系",
          "caption": "蓝色边是转到基座方向的局部向量，橙色边是原点偏移，绿色边是最终位置。",
          "alt": "绿色位置向量等于橙色坐标原点偏移与蓝色旋转后的局部位移之和。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-coordinate-compose.svg"
        }
      ]
    }
  },
  {
    "id": "forward-kinematics",
    "category": "robotics",
    "title": "正运动学：从关节角算到工具位置",
    "subtitle": "用两连杆理解 FK，再把标准 DH 参数写成矩阵",
    "lead": "正运动学 FK 的输入是关节状态，输出是末端位姿。先画一条两连杆机械臂，用三角函数得到答案，再用 DH 矩阵得到同一个答案；最后把夹爪上的工具偏移接进去。",
    "level": "基础",
    "prerequisites": "坐标变换、sin/cos、矩阵乘法。",
    "objectives": [
      "推导平面 2R 机械臂的 FK",
      "实现标准 DH 变换",
      "区分连杆末端、法兰和 TCP"
    ],
    "sections": [
      {
        "title": "1 · 从一张俯视图开始",
        "paragraphs": [
          "设机械臂在 xy 平面运动，两关节均绕 +z 旋转，正方向按右手定则。第一段长 L₁=1 m，第二段长 L₂=0.7 m。q₁ 是第一段相对基座 +x 的角度，q₂ 是第二段相对第一段的角度；第二段相对基座的方向因此是 q₁+q₂。",
          "把两段向量首尾相接，就得到末端位置。零位 q₁=q₂=0 时，末端应在 [1.7,0]；这是最先做的检查。姿态也有明确答案：工具 x 轴的朝向 φ=q₁+q₂。"
        ],
        "formula": "x = L₁ cos q₁ + L₂ cos(q₁+q₂)\ny = L₁ sin q₁ + L₂ sin(q₁+q₂)\nφ = q₁+q₂"
      },
      {
        "title": "2 · 将几何关系装进 DH 表",
        "paragraphs": [
          "这里使用标准 DH：第 i 个关节绕 z_(i−1) 转动，相邻坐标架的变换依次为绕 z 旋转 θ、沿 z 平移 d、沿新 x 平移 a、绕新 x 旋转 α。a 描述连杆间公法线长度，α 描述相邻关节轴夹角，d 是轴向偏移。旋转关节把 θ 作为变量，移动关节则把 d 作为变量。",
          "本例两轴平行且没有高度差，所以两行参数分别是 (θ=q₁,d=0,a=1,α=0) 与 (θ=q₂,d=0,a=0.7,α=0)。矩阵实现必须与这套乘法顺序配对；读取现成参数表时先查明它采用标准 DH 还是改进 DH。"
        ],
        "formula": "T_(i−1,i) = Rz(θᵢ) Tz(dᵢ) Tx(aᵢ) Rx(αᵢ)\nT_02 = T_01 T_12"
      },
      {
        "title": "3 · 手算一个可核对的姿态",
        "paragraphs": [
          "取 q₁=30°、q₂=−60°。第一段贡献 [0.866025,0.5]，第二段绝对角度为 −30°，贡献 [0.606218,−0.35]，相加得到 [1.472243,0.15] m。末端朝向为 −30°。",
          "这一步同时检查了角度是相对量还是绝对量：若把第二段写成 cos(q₂)、sin(q₂)，算出的图形相当于第二个角直接相对基座定义，已经变成另一个机械臂模型。把手算值留作程序的基准样本。"
        ]
      },
      {
        "title": "4 · 用同一段代码计算法兰与 TCP",
        "paragraphs": [
          "TCP 是真正执行任务的工具中心点。假设夹爪尖端沿末端自身 +x 再伸出 0.1 m，工具变换就是 T_2tcp 的 x 平移为 0.1。应右乘这个安装变换，得到 T_0tcp；此时尖端位置是 [1.558846,0.1] m。下面脚本同时计算连杆末端与 TCP，并用三角函数独立核对 DH 结果。"
        ],
        "code": "import numpy as np\n\ndef dh(theta, d, a, alpha):\n    c, s = np.cos(theta), np.sin(theta)\n    ca, sa = np.cos(alpha), np.sin(alpha)\n    return np.array([[c, -s*ca, s*sa, a*c],\n                     [s, c*ca, -c*sa, a*s],\n                     [0., sa, ca, d],\n                     [0., 0., 0., 1.]])\n\nq1, q2 = np.deg2rad([30., -60.])\nT_02 = dh(q1, 0., 1., 0.) @ dh(q2, 0., 0.7, 0.)\nT_2tcp = np.eye(4)\nT_2tcp[0, 3] = 0.1\nT_0tcp = T_02 @ T_2tcp\nprint(\"link endpoint:\", np.round(T_02[:2, 3], 6))\nprint(\"TCP:\", np.round(T_0tcp[:2, 3], 6))\nprint(\"heading degrees:\", np.rad2deg(np.arctan2(T_02[1, 0], T_02[0, 0])))\ngeometric = [np.cos(q1)+0.7*np.cos(q1+q2),\n             np.sin(q1)+0.7*np.sin(q1+q2)]\nassert np.allclose(T_02[:2, 3], geometric)\n",
        "codeLanguage": "python",
        "expected": "link endpoint: [1.472243 0.15    ]\nTCP: [1.558846 0.1     ]\nheading degrees: -29.999999999999996"
      },
      {
        "title": "5 · 把例子迁移到真实机械臂",
        "paragraphs": [
          "先固定机器人模型的零位定义，再确认编码器正方向、角度偏置和关节顺序。某关节“屏幕显示零度”不一定等于模型里的 θ=0，常见写法是 θᵢ=sᵢqᵢ+offsetᵢ，其中 sᵢ 为 +1 或 −1。随后逐段连乘，保留每个中间坐标架位置，画出的骨架应与机械臂姿态一致。",
          "末端位置总差一截时，优先核对 flange→TCP 的工具变换；误差随某关节转动而绕圈变化时，检查该关节轴和偏置。机器人用 URDF 定义模型时，可按 parent→joint origin→joint motion→child 的关系连乘，无需先手工转成 DH。"
        ]
      },
      {
        "title": "6 · 从 FK 走向 Jacobian 与控制",
        "paragraphs": [
          "FK 给出某个关节角下“在哪里”；对它求偏导得到 Jacobian，描述关节微小变化使末端往哪里走。这就是下一篇数值 IK 的基础。FK 本身没有质量、惯量或力矩，跟踪运动还需要控制器。",
          "Modern Robotics 的指数积 POE 用关节螺旋轴和零位末端变换表达同一条运动链。读它时把本例当作对照：DH 是逐段坐标架建模，POE 是从固定参考系写关节运动，最终都必须得到相同的 T_0tcp。"
        ]
      }
    ],
    "exercise": {
      "question": "把 q₁、q₂ 改为 90°、−90°，其余长度与工具偏移保持不变。连杆末端和 TCP 在哪里？",
      "answer": "第一段沿 +y，贡献 [0,1]；第二段绝对朝向为 0°，贡献 [0.7,0]。连杆末端为 [0.7,1] m，TCP 再沿基座 +x 增加 0.1 m，得到 [0.8,1] m。末端朝向为 0°。"
    },
    "sources": [
      {
        "title": "Modern Robotics · 空间坐标下的指数积",
        "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/4-1-1-product-of-exponentials-formula-in-the-space-frame/"
      },
      {
        "title": "Spong 等 · Forward Kinematics: The Denavit–Hartenberg Convention",
        "url": "https://users.cs.duke.edu/~brd/Teaching/Bio/asmb/current/Papers/chap3-forward-kinematics.pdf"
      },
      {
        "title": "MIT Robotic Manipulation · Basic Pick and Place",
        "url": "https://manipulation.mit.edu/pick.html"
      }
    ],
    "resourceIds": [
      "modern-rigid-transforms",
      "mit-underactuated",
      "hf-robotics-course"
    ],
    "taskTitle": "已知两个关节角，算出夹爪尖端在哪里",
    "quickSteps": [
      {
        "title": "设定机械臂尺寸",
        "text": "两段长 1 m、0.7 m，关节角 30°、−60°；夹爪尖端沿末端自身 x 轴伸出 0.1 m。"
      },
      {
        "title": "运行 FK 脚本",
        "text": "每段用一个标准 DH 矩阵表示，依次相乘，再右乘夹爪安装偏移。代码同时输出连杆末端和 TCP。"
      },
      {
        "title": "检查工具偏移的方向",
        "text": "末端朝向 −30°，所以尖端偏移让 x 增加、y 减小。对比两行坐标后，把关节角改成 90°、−90°再计算。"
      }
    ],
    "quickResult": "连杆末端 [1.472243,0.15] m；夹爪尖端 TCP [1.558846,0.1] m；朝向 −30°。",
    "track": "foundation",
    "knowledge": {
      "id": "forward-kinematics",
      "category": "robotics",
      "direction": "geometry",
      "title": "正运动学与机构建模",
      "summary": "正运动学把关节角或关节位移映射为末端位姿，连接机械结构、传感器读数与任务空间。",
      "essentials": [
        {
          "title": "关节角怎样累积成末端的位置？",
          "text": "正运动学沿机构逐段累积变换；一组关节状态确定开链机械臂的一个末端位姿。",
          "paragraphs": [
            "在平面两连杆中，第一段相对基座的角度为 q₁，第二关节测量的是第二段相对第一段的角度 q₂，所以第二段相对基座的朝向是 q₁+q₂。每根连杆先沿自己的方向形成向量，再首尾相加得到末端位置。这同时解释了为什么把第二段写成 L₂cos q₂ 会出错：那相当于把第二个角误当成相对基座的绝对角度。",
            "同一规则可以扩展到任意开链机构：关节变换取决于当前角度或位移，固定安装变换取决于连杆几何，两者按实际连接顺序相乘。模型零位、编码器零位和角度正方向必须对应起来，常用 θᵢ=sᵢqᵢ+offsetᵢ 表示正负号与零偏。否则即使每个矩阵都合法，合成的机器人姿态仍会与实际机械结构不同。"
          ],
          "equation": {
            "latex": "\\begin{gathered}p(q)=\\begin{bmatrix}L_1\\cos q_1+L_2\\cos(q_1+q_2)\\\\L_1\\sin q_1+L_2\\sin(q_1+q_2)\\end{bmatrix},\\qquad \\phi=q_1+q_2\\end{gathered}",
            "plain": "x=L₁cos q₁+L₂cos(q₁+q₂)；y=L₁sin q₁+L₂sin(q₁+q₂)；φ=q₁+q₂",
            "terms": [
              {
                "symbol": "L₁ / L₂",
                "meaning": "两段连杆长度"
              },
              {
                "symbol": "q₁ / q₂",
                "meaning": "相邻连杆之间的关节角，进入三角函数时用弧度"
              },
              {
                "symbol": "φ",
                "meaning": "末端相对基座的平面朝向"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"x=L₁cos q₁+L₂cos(q₁+q₂)；y=L₁sin q₁+L₂sin(q₁+q₂)；φ=q₁+q₂\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mi>p</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>L</mi><mn>1</mn></msub><mi>cos</mi><msub><mi>q</mi><mn>1</mn></msub><mo>+</mo><msub><mi>L</mi><mn>2</mn></msub><mi>cos</mi><mo stretchy=\"false\">(</mo><msub><mi>q</mi><mn>1</mn></msub><mo>+</mo><msub><mi>q</mi><mn>2</mn></msub><mo stretchy=\"false\">)</mo></mtd></mtr><mtr><mtd><msub><mi>L</mi><mn>1</mn></msub><mi>sin</mi><msub><mi>q</mi><mn>1</mn></msub><mo>+</mo><msub><mi>L</mi><mn>2</mn></msub><mi>sin</mi><mo stretchy=\"false\">(</mo><msub><mi>q</mi><mn>1</mn></msub><mo>+</mo><msub><mi>q</mi><mn>2</mn></msub><mo stretchy=\"false\">)</mo></mtd></mtr></mtable><mo>]</mo><mo>,</mo><mspace width=\"2em\" /><mi>ϕ</mi><mo>=</mo><msub><mi>q</mi><mn>1</mn></msub><mo>+</mo><msub><mi>q</mi><mn>2</mn></msub></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}p(q)=\\begin{bmatrix}L_1\\cos q_1+L_2\\cos(q_1+q_2)\\\\L_1\\sin q_1+L_2\\sin(q_1+q_2)\\end{bmatrix},\\qquad \\phi=q_1+q_2\\end{gathered}"
          },
          "worked": {
            "title": "用手算检查一次模型",
            "text": "L₁=1、L₂=0.7 m，q₁=30°、q₂=−60°时，两段分别贡献 [0.866025,0.5] 与 [0.606218,−0.35] m，末端为 [1.472243,0.15] m，朝向 −30°。"
          },
          "plain": [
            "正运动学根据关节状态计算末端位置与朝向。每段连杆都接在前一段上，所以后面连杆的朝向包含前面关节带来的转动。将每段在基座中的方向和长度依次相加，就能找到末端。",
            "空间机械臂也遵循同样过程，只是用矩阵同时表达转动和平移。先对应模型零位与关节读数，再沿实际连接顺序组合各段变换；每经过一个关节，都得到下一段连杆相对基座的姿态。"
          ]
        },
        {
          "title": "怎样把同一机构写成可计算模型？",
          "text": "DH 按相邻连杆建立坐标架；指数积按零位的关节运动轴组织变换。",
          "paragraphs": [
            "标准 DH 把相邻坐标架的变换固定写成四项乘积：绕前一根 z 轴转 θ，沿该轴偏移 d，再沿新 x 轴偏移 a，绕该 x 轴转 α。θ 与 d 描述关节轴方向上的转动和位移，a 与 α 描述相邻轴的间距和夹角。旋转关节通常让 θ 变化，移动关节让 d 变化；参数表必须与标准或改进 DH 的具体乘法顺序配套。",
            "指数积形式先固定所有关节为零时的末端变换 M，再记录各关节在空间参考系中的螺旋轴 Sᵢ。对旋转轴，角速度方向是单位向量 ω，线速度部分为 −ω×r，其中 r 是轴上一点；矩阵指数把该轴的一次有限转动写成刚体变换。按关节顺序连乘后再乘 M，就得到与 DH 相同的末端结果，但不必逐段选择 DH 坐标架。"
          ],
          "equation": {
            "latex": "\\begin{gathered}T_{i-1,i}=R_z(\\theta_i)T_z(d_i)T_x(a_i)R_x(\\alpha_i),\\qquad T_{0n}=\\prod_{i=1}^{n}T_{i-1,i}\\\\ T(q)=e^{[S_1]q_1}\\cdots e^{[S_n]q_n}M,\\quad S_i=\\begin{bmatrix}\\omega_i\\\\-\\omega_i\\times r_i\\end{bmatrix}\\end{gathered}",
            "plain": "标准 DH：T_(i−1,i)=Rz(θᵢ)Tz(dᵢ)Tx(aᵢ)Rx(αᵢ)\n空间指数积：T(q)=exp([S₁]q₁)…exp([Sₙ]qₙ)M",
            "terms": [
              {
                "symbol": "aᵢ / αᵢ",
                "meaning": "相邻关节轴的公法线长度与轴间夹角"
              },
              {
                "symbol": "dᵢ / θᵢ",
                "meaning": "沿前一根 z 轴的偏移与绕该轴的角度"
              },
              {
                "symbol": "M",
                "meaning": "全部关节为零时的末端变换"
              },
              {
                "symbol": "[Sᵢ]",
                "meaning": "螺旋轴的四阶矩阵表示；所列 Sᵢ 公式针对单位旋转轴"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"标准 DH：T_(i−1,i)=Rz(θᵢ)Tz(dᵢ)Tx(aᵢ)Rx(αᵢ)&#10;空间指数积：T(q)=exp([S₁]q₁)…exp([Sₙ]qₙ)M\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>T</mi><mrow><mi>i</mi><mo>−</mo><mn>1</mn><mo>,</mo><mi>i</mi></mrow></msub><mo>=</mo><msub><mi>R</mi><mi>z</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>θ</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><msub><mi>T</mi><mi>z</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>d</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><msub><mi>T</mi><mi>x</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><msub><mi>R</mi><mi>x</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>α</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>T</mi><mrow><mn>0</mn><mi>n</mi></mrow></msub><mo>=</mo><munderover><mo>∏</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>n</mi></mrow></munderover><msub><mi>T</mi><mrow><mi>i</mi><mo>−</mo><mn>1</mn><mo>,</mo><mi>i</mi></mrow></msub></mtd></mtr><mtr><mtd columnalign=\"center\"><mi>T</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msup><mi>e</mi><mrow><mo stretchy=\"false\">[</mo><msub><mi>S</mi><mn>1</mn></msub><mo stretchy=\"false\">]</mo><msub><mi>q</mi><mn>1</mn></msub></mrow></msup><mo>⋯</mo><msup><mi>e</mi><mrow><mo stretchy=\"false\">[</mo><msub><mi>S</mi><mi>n</mi></msub><mo stretchy=\"false\">]</mo><msub><mi>q</mi><mi>n</mi></msub></mrow></msup><mi>M</mi><mo>,</mo><mspace width=\"1em\" /><msub><mi>S</mi><mi>i</mi></msub><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>ω</mi><mi>i</mi></msub></mtd></mtr><mtr><mtd><mo>−</mo><msub><mi>ω</mi><mi>i</mi></msub><mo>×</mo><msub><mi>r</mi><mi>i</mi></msub></mtd></mtr></mtable><mo>]</mo></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}T_{i-1,i}=R_z(\\theta_i)T_z(d_i)T_x(a_i)R_x(\\alpha_i),\\qquad T_{0n}=\\prod_{i=1}^{n}T_{i-1,i}\\\\ T(q)=e^{[S_1]q_1}\\cdots e^{[S_n]q_n}M,\\quad S_i=\\begin{bmatrix}\\omega_i\\\\-\\omega_i\\times r_i\\end{bmatrix}\\end{gathered}"
          },
          "plain": [
            "DH 参数把相邻连杆的关系整理为两次转动和两次平移，代入关节读数便得到一段变换。沿机械结构连续相乘，就把许多局部关系汇成基座到末端的完整关系。",
            "指数积是另一种并列的建模方式：记录关节零位时的运动轴和末端位置，再把各关节运动按顺序组合。两种方法都描述同一机构几何，正确建模后会给出一致的末端位置与朝向。"
          ]
        },
        {
          "title": "夹爪尖端的位置为什么还要另算？",
          "text": "法兰的位姿不等于工具工作点的位姿；安装偏移随末端朝向一起旋转。",
          "paragraphs": [
            "设机器人模型终点为法兰 f，真正工作点为工具中心 t。夹爪安装完成后，T_ft 固定不变，但 T_bf 随关节变化。工具位置应写成 p_bt=R_bf p_ft+p_bf：先把安装偏移从法兰轴转到基座轴，再加上法兰位置。若直接在基座坐标上加一个固定偏移，手腕一转，计算点就会脱离实际工具尖端。",
            "工具偏移还会改变线速度关系。相同角速度下，离转轴更远的工具点扫过更长弧线，所以 TCP 的位置 Jacobian 与法兰的位置 Jacobian 通常不同，虽然两者角速度相同。建模时应先选定任务控制的是法兰、指尖还是吸盘中心，再计算对应的 FK 和 Jacobian；这也决定了后续 IK 应满足哪个点的位置误差。"
          ],
          "equation": {
            "latex": "\\begin{gathered}T_{bt}=T_{bf}T_{ft},\\quad p_{bt}=R_{bf}p_{ft}+p_{bf},\\qquad v_t=v_f+\\omega\\times(R_{bf}p_{ft})\\end{gathered}",
            "plain": "T_bt=T_bf T_ft；p_bt=R_bf p_ft+p_bf；v_t=v_f+ω×(R_bf p_ft)",
            "terms": [
              {
                "symbol": "p_ft",
                "meaning": "工具工作点相对法兰的固定位置，表达在法兰坐标系"
              },
              {
                "symbol": "v_f / v_t",
                "meaning": "法兰原点与工具点相对基座的线速度，均表达在基座系"
              },
              {
                "symbol": "ω",
                "meaning": "末端相对基座的角速度，表达在基座系"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"T_bt=T_bf T_ft；p_bt=R_bf p_ft+p_bf；v_t=v_f+ω×(R_bf p_ft)\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>T</mi><mrow><mi>b</mi><mi>t</mi></mrow></msub><mo>=</mo><msub><mi>T</mi><mrow><mi>b</mi><mi>f</mi></mrow></msub><msub><mi>T</mi><mrow><mi>f</mi><mi>t</mi></mrow></msub><mo>,</mo><mspace width=\"1em\" /><msub><mi>p</mi><mrow><mi>b</mi><mi>t</mi></mrow></msub><mo>=</mo><msub><mi>R</mi><mrow><mi>b</mi><mi>f</mi></mrow></msub><msub><mi>p</mi><mrow><mi>f</mi><mi>t</mi></mrow></msub><mo>+</mo><msub><mi>p</mi><mrow><mi>b</mi><mi>f</mi></mrow></msub><mo>,</mo><mspace width=\"2em\" /><msub><mi>v</mi><mi>t</mi></msub><mo>=</mo><msub><mi>v</mi><mi>f</mi></msub><mo>+</mo><mi>ω</mi><mo>×</mo><mo stretchy=\"false\">(</mo><msub><mi>R</mi><mrow><mi>b</mi><mi>f</mi></mrow></msub><msub><mi>p</mi><mrow><mi>f</mi><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}T_{bt}=T_{bf}T_{ft},\\quad p_{bt}=R_{bf}p_{ft}+p_{bf},\\qquad v_t=v_f+\\omega\\times(R_{bf}p_{ft})\\end{gathered}"
          },
          "worked": {
            "title": "同一姿态下比较法兰和尖端",
            "text": "沿末端自身 +x 伸出 0.1 m，在 −30°朝向下，基座中的偏移为 [0.086603,−0.05] m。接在前例末端后，TCP 为 [1.558846,0.1] m。"
          },
          "plain": [
            "机器人模型常计算到法兰，也就是安装工具的连接面；任务通常关心夹爪尖端或吸盘中心。这个实际工作点叫工具中心点，它相对法兰有固定偏移，需要继续接在运动链的末尾。",
            "法兰转动时，工具偏移也会跟着转，所以要先把偏移转到基座方向，再加上法兰位置。选定工具中心点后，位置计算、运动变化和目标求解都围绕这个点展开，保持任务定义一致。"
          ]
        }
      ],
      "comparison": {
        "headers": [
          "概念",
          "已知量",
          "所求量"
        ],
        "rows": [
          [
            "正运动学 FK",
            "机构参数、关节状态",
            "末端位姿"
          ],
          [
            "逆运动学 IK",
            "机构参数、目标位姿",
            "满足目标的关节状态"
          ],
          [
            "工具变换",
            "法兰到 TCP 的安装关系",
            "实际工作点的位姿"
          ]
        ]
      },
      "connections": [
        "coordinate-transforms",
        "inverse-kinematics"
      ],
      "sources": [
        {
          "title": "Modern Robotics · 4.1.1",
          "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/4-1-1-product-of-exponentials-formula-in-the-space-frame/",
          "focus": "从零位与关节螺旋轴构造正运动学。"
        },
        {
          "title": "MIT Manipulation · Basic Pick and Place",
          "url": "https://manipulation.mit.edu/pick.html",
          "focus": "由机器人关节状态得到夹爪位姿与运动关系。"
        }
      ],
      "examplePurpose": "现有两连杆代码让三角函数与 DH 连乘得到同一答案，并展示工具偏移怎样随末端朝向变化。",
      "flow": {
        "title": "关节读数怎样变成工具中心的位姿",
        "steps": [
          {
            "label": "读取关节状态",
            "input": "q：n 个关节角或位移；机构模型",
            "operation": "将传感器或控制器给出的关节读数，与模型中的关节顺序、正方向和零位对应起来。机构尺寸保持固定，当前关节值决定每个活动连接转过多少或移动多远。",
            "output": "与模型一致的 q → 局部变换计算"
          },
          {
            "label": "构造局部变换",
            "input": "q 与已选定的 DH 或指数积模型",
            "operation": "按所选模型计算各关节带来的变换，并保留模型中的固定安装关系。DH 与指数积各自提供完整的建模方式，在这一阶段使用已经确定的一套表达。",
            "output": "有序的 4×4 变换及固定关系 → 运动链组合"
          },
          {
            "label": "累积法兰位姿",
            "input": "沿机构连接排列的局部变换",
            "operation": "从基座开始，按照连杆和关节的实际连接顺序组合变换。每一步都把下一段的坐标接入前面的结果，最终得到法兰在基座中的位置和朝向。",
            "output": "T_bf：法兰→基座，4×4 → 工具安装关系"
          },
          {
            "label": "接入工具偏移",
            "input": "T_bf 与固定 T_ft：工具→法兰",
            "operation": "在法兰位姿后接上工具安装变换，把工具中心的偏移先转到基座方向，再加上法兰位置。由此得到实际工作点的位姿，后续目标和误差都可围绕它定义。",
            "output": "T_bt：工具→基座，4×4 → 任务空间计算"
          }
        ],
        "caption": "DH 与指数积是并列的机构表达；选定一种模型后，沿运动链计算并接上工具变换。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "robot-fk-two-link",
          "file": "robot-fk-two-link.svg",
          "guideId": "forward-kinematics",
          "sectionIndex": 0,
          "title": "两连杆的关节角如何累积",
          "caption": "先看基座到第一段的 q₁，再看两段之间的 q₂，第二段绝对朝向为两者之和。",
          "alt": "平面两连杆机械臂标出连杆长度、第一关节角和相对第二关节角。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-fk-two-link.svg"
        },
        {
          "id": "robot-fk-tool-offset",
          "file": "robot-fk-tool-offset.svg",
          "guideId": "forward-kinematics",
          "sectionIndex": 2,
          "title": "从法兰位姿得到工具中心",
          "caption": "橙色线段固定在法兰坐标系上，法兰转动时，它在基座中的方向也随之变化。",
          "alt": "两连杆末端法兰连接橙色工具偏移，末端局部坐标轴与工具中心位置一起显示。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-fk-tool-offset.svg"
        }
      ]
    }
  },
  {
    "id": "inverse-kinematics",
    "category": "robotics",
    "title": "解 IK：解析解、Jacobian 与数值迭代",
    "subtitle": "从一个目标点出发，算出两组关节角，再实现阻尼最小二乘",
    "lead": "逆运动学 IK 把目标末端位置变成关节角。这里先用几何方法看清为什么会有多个解，再把“误差—Jacobian—更新”写成可运行的循环，理解求解器究竟在迭代什么。",
    "level": "基础 → 进阶",
    "prerequisites": "两连杆 FK、矩阵乘法、偏导数。",
    "objectives": [
      "求两连杆 IK 的两条解析分支",
      "推导并验证位置 Jacobian",
      "运行 DLS 并解释奇异点附近的行为"
    ],
    "demo": "ik",
    "sections": [
      {
        "title": "1 · 先判断目标在不在工作空间",
        "paragraphs": [
          "正文沿用 L₁=1、L₂=0.7 m 的两连杆，目标 p*=[1.2,0.5] m，只要求末端位置。它到基座距离为 1.3 m，落在 |L₁−L₂|≤r≤L₁+L₂，即 [0.3,1.7] m 内。二维两个关节通常能控制两个位置分量；再指定任意朝向，会多出一个约束。",
          "下方交互实验使用 L₂=0.8 m，范围随之变为 [0.2,1.8] m，可用它拖动目标观察变化；本页代码固定 L₂=0.7，方便与前一篇手算数据衔接。"
        ]
      },
      {
        "title": "2 · 用余弦定理找出两条分支",
        "paragraphs": [
          "对基座、肘部和目标构成的三角形应用余弦定理，先得到 cos q₂。sin q₂ 可以取正也可以取负，对应手肘位于目标连线两侧。然后从目标方向角中减去第二连杆引起的偏转，得到 q₁。使用 atan2(y,x) 可以保留象限信息。",
          "本例 c₂=1/7，两组解约为 [−9.584363°,81.786789°] 和 [54.824092°,−81.786789°]。把两组关节角分别代回 FK，末端都回到 [1.2,0.5]。选择分支时，再比较关节限位、与当前姿态的距离和碰撞情况。"
        ],
        "formula": "c₂ = (x²+y²−L₁²−L₂²)/(2L₁L₂)\nq₂ = ±acos(c₂)\nq₁ = atan2(y,x)−atan2(L₂ sin q₂,L₁+L₂ cos q₂)"
      },
      {
        "title": "3 · Jacobian 告诉你下一小步怎么走",
        "paragraphs": [
          "设末端当前位置为 f(q)，误差 e=p*−f(q)。在当前姿态附近，f(q+Δq)≈f(q)+JΔq，因此希望解 JΔq≈e。J 的第一列表示只转关节一时的末端变化，第二列表示只转关节二时的变化。对前一篇 FK 分别求偏导即可得到它。",
          "本例 det(J)=L₁L₂ sin q₂。当 q₂=0 或 π 时两段共线，Jacobian 丢失一个瞬时运动方向。在完全伸直的位置，微小转动首先产生侧向位移，沿手臂方向的位移要到更高阶才出现。"
        ],
        "formula": "J = [[−L₁ sin q₁−L₂ sin(q₁+q₂), −L₂ sin(q₁+q₂)],\n     [ L₁ cos q₁+L₂ cos(q₁+q₂),  L₂ cos(q₁+q₂)]]"
      },
      {
        "title": "4 · 运行阻尼最小二乘求解器",
        "paragraphs": [
          "阻尼最小二乘 DLS 在降低任务误差的同时惩罚过大的关节步长。这里 λ=0.03，初值 q=[0.2,0.9] rad，每次关节更新的向量长度最多 0.2 rad。循环顺序固定为：算 FK、检查残差、算 J、解线性方程、更新 q。代码中的有限差分还会独立检查解析 Jacobian 是否写对。"
        ],
        "formula": "Δq = Jᵀ(JJᵀ+λ²I)⁻¹e\n等价于最小化 ||JΔq−e||²+λ²||Δq||²",
        "code": "import numpy as np\n\nL1, L2 = 1., 0.7\ntarget = np.array([1.2, 0.5])\n\ndef fk(q):\n    a, b = q[0], q.sum()\n    return np.array([L1*np.cos(a)+L2*np.cos(b),\n                     L1*np.sin(a)+L2*np.sin(b)])\n\ndef jacobian(q):\n    a, b = q[0], q.sum()\n    return np.array([[-L1*np.sin(a)-L2*np.sin(b), -L2*np.sin(b)],\n                     [L1*np.cos(a)+L2*np.cos(b), L2*np.cos(b)]])\n\nc2 = (target @ target - L1**2 - L2**2)/(2*L1*L2)\nif abs(c2) > 1 + 1e-12:\n    raise ValueError(\"target outside workspace\")\nfor sign in (1, -1):\n    q2 = sign*np.arccos(np.clip(c2, -1, 1))\n    q1 = np.arctan2(target[1], target[0])-np.arctan2(L2*np.sin(q2), L1+L2*np.cos(q2))\n    print(\"analytic degrees:\", np.round(np.rad2deg([q1, q2]), 6))\n\nq = np.array([0.2, 0.9])\nlam = 0.03\nfor k in range(200):\n    error = target-fk(q)\n    if np.linalg.norm(error) < 1e-9:\n        break\n    J = jacobian(q)\n    dq = J.T @ np.linalg.solve(J @ J.T + lam**2*np.eye(2), error)\n    dq *= min(1., 0.2/max(np.linalg.norm(dq), 1e-12))\n    q += dq\nresidual = np.linalg.norm(target-fk(q))\nprint(\"numeric degrees:\", np.round(np.rad2deg(q), 6))\nprint(\"residual metres:\", residual)\neps = 1e-6\nJ_fd = np.column_stack([(fk(q+eps*axis)-fk(q-eps*axis))/(2*eps) for axis in np.eye(2)])\nassert residual < 1e-8\nassert np.allclose(jacobian(q), J_fd, atol=1e-8)\n",
        "codeLanguage": "python",
        "expected": "analytic degrees: [-9.584363 81.786789]\nanalytic degrees: [ 54.824092 -81.786789]\nnumeric degrees: [-9.584363 81.786789]\nresidual metres: 2.069698654776798e-11"
      },
      {
        "title": "5 · 从迭代轨迹读出问题",
        "paragraphs": [
          "改变初值，数值解可能收敛到另一条分支；目标连续移动时，用上一次解作为新初值，关节变化通常更连续。若误差升高，可以缩短更新步长或做回溯搜索；若目标超出工作空间，迭代次数再多也到不了，应先报告几何残差。",
          "DLS 改善近奇异时的大步长问题，却不会凭空创造缺失的方向。比如 q=[0,0]，目标在同一 x 轴且更靠近基座，此时 e 只有 x 分量而 J 第一行为零，更新会停在原地。给初值一个小弯曲，才能看到向内收臂的路径。"
        ]
      },
      {
        "title": "6 · 迁移到六维末端位姿",
        "paragraphs": [
          "空间机械臂通常同时处理位置与姿态。位置误差可以直接相减；旋转误差可取 log(R目标 R当前ᵀ) 对应的三维旋转向量，并与在同一参考系表达的角速度 Jacobian 配对。若把任务向量排列为 [位置；旋转]，Jacobian 行顺序也必须相同。",
          "位置以米计、旋转以弧度计，组合目标时需要选择两者权重，使“少转一点”和“少移动一点”的取舍明确。实际 IK 再加入关节上下界与碰撞约束；本例的价值是把其内部最基本的误差下降步骤拆开，并用数值结果验证。"
        ]
      }
    ],
    "exercise": {
      "question": "目标改为 [1.8,0] m 会发生什么？若改为 [1.7,0]，解析解与 Jacobian 又是什么状态？",
      "answer": "[1.8,0] 超过最大半径 1.7 m，c₂=(3.24−1−0.49)/1.4=1.25，没有实数 IK。目标 [1.7,0] 对应 q₁=q₂=0，两条解析分支重合，det(J)=0；它能到达该位置，但无法在该姿态产生任意二维瞬时末端速度。"
    },
    "sources": [
      {
        "title": "Modern Robotics · 数值逆运动学",
        "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-1-of-2/"
      },
      {
        "title": "MIT Robotic Manipulation · Jacobian 与微分 IK",
        "url": "https://manipulation.mit.edu/pick.html"
      }
    ],
    "resourceIds": [
      "modern-numerical-ik",
      "mit-underactuated",
      "isaac-lab"
    ],
    "taskTitle": "已知目标坐标，求出两个关节角",
    "quickSteps": [
      {
        "title": "设定目标与连杆长度",
        "text": "脚本中 L₁=1 m、L₂=0.7 m，目标 [1.2,0.5] m。目标距离基座 1.3 m，落在 [0.3,1.7] m 的可达范围内。"
      },
      {
        "title": "同时跑解析解与数值解",
        "text": "复制完整代码运行。前两行输出肘部两侧的解析解，第三行输出从初值 [0.2,0.9] rad 开始迭代得到的解。"
      },
      {
        "title": "检查误差并改变初值",
        "text": "末端残差应小于 1e−8 m。把初值换到另一侧观察会收敛到哪组解；也可在下方拖动目标点，切换解析分支。"
      }
    ],
    "quickResult": "两组关节角约为 [−9.584°,81.787°] 与 [54.824°,−81.787°]；数值迭代落在第一组，位置误差约 2e−11 m。",
    "track": "foundation",
    "knowledge": {
      "id": "inverse-kinematics",
      "category": "robotics",
      "direction": "motion",
      "title": "逆运动学、Jacobian 与奇异性",
      "summary": "逆运动学从目标位姿寻找关节状态；Jacobian 描述局部运动关系，是数值求解与末端控制的核心。",
      "essentials": [
        {
          "title": "同一目标为什么会对应多组关节角？",
          "text": "逆运动学求的是满足目标的关节集合；这个集合可能为空、包含多个分支或具有连续自由度。",
          "paragraphs": [
            "两连杆末端离基座的距离必须位于两段长度之差与长度之和之间，这个环形区域就是位置工作空间。余弦定理先给出 cos q₂，但同一个余弦通常对应一正一负两个角度；它们让肘部落在目标连线两侧。把每个 q₂ 代回目标的方向角，就得到各自的 q₁。两条分支在完全伸直或折叠时会合并，而不是始终有两个不同解。",
            "关节限位会删掉一部分几何解，碰撞约束还会进一步缩小可用集合。二维两个关节通常只能独立指定两个位置分量，若再任意规定朝向，就增加了一个未必能够满足的条件。对冗余机械臂，任务约束少于可用自由度，往往存在保持末端不动的关节变化，可用来远离限位或调整肘部姿态。"
          ],
          "equation": {
            "latex": "\\begin{gathered}|L_1-L_2|\\leq\\sqrt{x^2+y^2}\\leq L_1+L_2,\\quad c_2=\\frac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}\\\\ q_2=\\pm\\arccos c_2,\\qquad q_1=\\operatorname{atan2}(y,x)-\\operatorname{atan2}(L_2\\sin q_2,L_1+L_2\\cos q_2)\\end{gathered}",
            "plain": "可达半径：|L₁−L₂|≤r≤L₁+L₂；c₂=(x²+y²−L₁²−L₂²)/(2L₁L₂)\nq₂=±acos(c₂)；q₁=atan2(y,x)−atan2(L₂sin q₂,L₁+L₂cos q₂)",
            "terms": [
              {
                "symbol": "x / y",
                "meaning": "目标点在机械臂基座中的位置"
              },
              {
                "symbol": "c₂",
                "meaning": "第二关节角的余弦；超出 [−1,1] 表示位置不可达"
              },
              {
                "symbol": "atan2",
                "meaning": "同时使用两个分量确定方向象限的反正切函数"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"可达半径：|L₁−L₂|≤r≤L₁+L₂；c₂=(x²+y²−L₁²−L₂²)/(2L₁L₂)&#10;q₂=±acos(c₂)；q₁=atan2(y,x)−atan2(L₂sin q₂,L₁+L₂cos q₂)\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mo stretchy=\"false\">|</mo><msub><mi>L</mi><mn>1</mn></msub><mo>−</mo><msub><mi>L</mi><mn>2</mn></msub><mo stretchy=\"false\">|</mo><mo>≤</mo><msqrt><mrow><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><msup><mi>y</mi><mn>2</mn></msup></mrow></msqrt><mo>≤</mo><msub><mi>L</mi><mn>1</mn></msub><mo>+</mo><msub><mi>L</mi><mn>2</mn></msub><mo>,</mo><mspace width=\"1em\" /><msub><mi>c</mi><mn>2</mn></msub><mo>=</mo><mfrac><mrow><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><msup><mi>y</mi><mn>2</mn></msup><mo>−</mo><msubsup><mi>L</mi><mn>1</mn><mn>2</mn></msubsup><mo>−</mo><msubsup><mi>L</mi><mn>2</mn><mn>2</mn></msubsup></mrow><mrow><mn>2</mn><msub><mi>L</mi><mn>1</mn></msub><msub><mi>L</mi><mn>2</mn></msub></mrow></mfrac></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mi>q</mi><mn>2</mn></msub><mo>=</mo><mi>±</mi><mi>arccos</mi><msub><mi>c</mi><mn>2</mn></msub><mo>,</mo><mspace width=\"2em\" /><msub><mi>q</mi><mn>1</mn></msub><mo>=</mo><mo /><mrow><mi>a</mi><mi>t</mi><mi>a</mi><mi>n</mi><mn>2</mn></mrow><mo stretchy=\"false\">(</mo><mi>y</mi><mo>,</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo>−</mo><mo /><mrow><mi>a</mi><mi>t</mi><mi>a</mi><mi>n</mi><mn>2</mn></mrow><mo stretchy=\"false\">(</mo><msub><mi>L</mi><mn>2</mn></msub><mi>sin</mi><msub><mi>q</mi><mn>2</mn></msub><mo>,</mo><msub><mi>L</mi><mn>1</mn></msub><mo>+</mo><msub><mi>L</mi><mn>2</mn></msub><mi>cos</mi><msub><mi>q</mi><mn>2</mn></msub><mo stretchy=\"false\">)</mo></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}|L_1-L_2|\\leq\\sqrt{x^2+y^2}\\leq L_1+L_2,\\quad c_2=\\frac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}\\\\ q_2=\\pm\\arccos c_2,\\qquad q_1=\\operatorname{atan2}(y,x)-\\operatorname{atan2}(L_2\\sin q_2,L_1+L_2\\cos q_2)\\end{gathered}"
          },
          "worked": {
            "title": "一组目标，两组关节角",
            "text": "L₁=1、L₂=0.7 m，目标 [1.2,0.5] m 时 c₂=1/7，解约为 [−9.584°,81.787°] 和 [54.824°,−81.787°]。把两组角代回 FK，都得到同一个目标。"
          },
          "plain": [
            "逆运动学从目标位置与朝向寻找关节状态。两连杆可以把肘部放在目标连线的两侧，同时让末端落在同一点；这些不同姿态就是不同解。目标所在区域与连杆长度共同决定哪些解存在。",
            "实际选解时，再把关节活动范围和碰撞条件加入考虑。通常会优先寻找接近当前姿态的解，使相邻目标之间的运动连贯。多余的自由度还可用于调整肘部，同时保持末端位置。"
          ]
        },
        {
          "title": "雅可比怎样把末端误差变成关节小步？",
          "text": "数值 IK 反复求解当前姿态附近的线性问题，而不是直接求一个全局逆函数。",
          "paragraphs": [
            "在当前关节 q 附近展开正运动学，得到 f(q+Δq)≈f(q)+J(q)Δq。令目标误差 e=x目标−f(q)，便希望 JΔq 尽量接近 e。满秩方阵可以求逆，矩形或降秩矩阵则用伪逆：它在最小二乘意义下减小线性误差，并在同样好的解中选择关节增量最小的一个。更新后姿态改变，Jacobian 也必须重新计算，反复迭代才能追踪非线性的机构几何。",
            "解析 Jacobian 可以用中心差分独立核对：分别给每个关节加减一个很小扰动，比较 FK 的变化。数值 IK 停止时应重新用真实 FK 检查位置残差，而不只看线性方程残差。六维任务还要单独计算旋转误差，并通过特征长度或权重处理米与弧度的尺度；误差与 Jacobian 的行顺序和参考系必须一致。"
          ],
          "equation": {
            "latex": "\\begin{gathered}e=x_d-f(q),\\quad J_{:,j}\\approx\\frac{f(q+\\varepsilon e_j)-f(q-\\varepsilon e_j)}{2\\varepsilon},\\quad\\Delta q=J^{\\dagger}e\\\\ J=U\\Sigma V^{\\mathsf T},\\qquad J^{\\dagger}=V\\Sigma^{\\dagger}U^{\\mathsf T}\\end{gathered}",
            "plain": "e=x_d−f(q)；J 第 j 列≈[f(q+εe_j)−f(q−εe_j)]/(2ε)；Δq=J†e\nSVD：J=UΣVᵀ；伪逆：J†=VΣ†Uᵀ",
            "terms": [
              {
                "symbol": "e",
                "meaning": "当前末端到目标的任务误差"
              },
              {
                "symbol": "e_j",
                "meaning": "仅第 j 个分量为 1 的关节空间单位向量"
              },
              {
                "symbol": "Σ†",
                "meaning": "对非零奇异值取倒数形成的伪逆对角矩阵"
              },
              {
                "symbol": "ε",
                "meaning": "有限差分扰动；转动关节的单位是弧度"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"e=x_d−f(q)；J 第 j 列≈[f(q+εe_j)−f(q−εe_j)]/(2ε)；Δq=J†e&#10;SVD：J=UΣVᵀ；伪逆：J†=VΣ†Uᵀ\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mi>e</mi><mo>=</mo><msub><mi>x</mi><mi>d</mi></msub><mo>−</mo><mi>f</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>J</mi><mrow><mi>:</mi><mo>,</mo><mi>j</mi></mrow></msub><mo>≈</mo><mfrac><mrow><mi>f</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo>+</mo><mi>ε</mi><msub><mi>e</mi><mi>j</mi></msub><mo stretchy=\"false\">)</mo><mo>−</mo><mi>f</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo>−</mo><mi>ε</mi><msub><mi>e</mi><mi>j</mi></msub><mo stretchy=\"false\">)</mo></mrow><mrow><mn>2</mn><mi>ε</mi></mrow></mfrac><mo>,</mo><mspace width=\"1em\" /><mi>Δ</mi><mi>q</mi><mo>=</mo><msup><mi>J</mi><mrow><mi>†</mi></mrow></msup><mi>e</mi></mtd></mtr><mtr><mtd columnalign=\"center\"><mi>J</mi><mo>=</mo><mi>U</mi><mi>Σ</mi><msup><mi>V</mi><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup><mo>,</mo><mspace width=\"2em\" /><msup><mi>J</mi><mrow><mi>†</mi></mrow></msup><mo>=</mo><mi>V</mi><msup><mi>Σ</mi><mrow><mi>†</mi></mrow></msup><msup><mi>U</mi><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}e=x_d-f(q),\\quad J_{:,j}\\approx\\frac{f(q+\\varepsilon e_j)-f(q-\\varepsilon e_j)}{2\\varepsilon},\\quad\\Delta q=J^{\\dagger}e\\\\ J=U\\Sigma V^{\\mathsf T},\\qquad J^{\\dagger}=V\\Sigma^{\\dagger}U^{\\mathsf T}\\end{gathered}"
          },
          "decision": {
            "title": "误差与步长都要看",
            "text": "关节更新很小但目标误差仍大，可能是不可达、限位或局部停滞；不能仅凭“变化很小”判为到达。现有代码在更新后检查真实位置残差小于 1e−8 m。"
          },
          "plain": [
            "雅可比矩阵描述当前位置附近，各关节轻微变化会让末端往哪里移动。先用目标减去当前末端位置得到误差，再利用这个局部关系，求出一组能缩小误差的关节变化量。",
            "更新关节后，重新计算末端位置和雅可比，再重复求解。每一步都依据新的姿态调整方向，这样一串小步便能沿着机械臂的实际几何关系靠近目标；初始姿态会影响最终选中的解。"
          ]
        },
        {
          "title": "接近奇异姿态时怎样控制更新步长？",
          "text": "奇异值描述局部运动能力；阻尼限制放大效应，关节与碰撞约束限制允许的运动。",
          "paragraphs": [
            "把 Jacobian 做奇异值分解后，每个奇异值表示沿某个关节组合运动时，末端响应有多大。接近零的奇异值意味着很弱的任务方向，伪逆会以它的倒数放大误差和噪声。阻尼最小二乘把这个增益改成 σ/(σ²+λ²)，让弱方向不会生成无限大的关节步长；代价是该方向的误差可能下降更慢。",
            "求解时还要分别处理目标可达性与关节约束。完全伸直的两连杆若只需要沿自身轴线向内移动，当前线性映射在该方向为零，即使增加阻尼也不会产生有效起步，应改变初值或采用能离开该局部姿态的方法。限位和速度上界则应进入小步优化约束；求完后直接截断关节角，可能破坏原本计划的任务误差下降方向。"
          ],
          "equation": {
            "latex": "\\begin{gathered}\\Delta q=J^{\\mathsf T}(JJ^{\\mathsf T}+\\lambda^2I)^{-1}e,\\quad g(\\sigma)=\\frac{\\sigma}{\\sigma^2+\\lambda^2}\\\\ \\min_{\\Delta q}\\ \\|W^{1/2}(J\\Delta q-e)\\|^2+\\lambda^2\\|\\Delta q\\|^2,\\quad q_{\\min}-q\\leq\\Delta q\\leq q_{\\max}-q\\end{gathered}",
            "plain": "无约束、等权 DLS：Δq=Jᵀ(JJᵀ+λ²I)⁻¹e；奇异方向增益 σ/(σ²+λ²)\n带限位：最小化 ||W½(JΔq−e)||²+λ²||Δq||²，且 q_min−q≤Δq≤q_max−q",
            "terms": [
              {
                "symbol": "λ",
                "meaning": "阻尼强度，必须与 Jacobian 的单位和任务缩放匹配"
              },
              {
                "symbol": "W",
                "meaning": "任务误差的正定权重矩阵"
              },
              {
                "symbol": "q_min / q_max",
                "meaning": "各关节允许的上下界"
              },
              {
                "symbol": "σ",
                "meaning": "Jacobian 的一个奇异值"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"无约束、等权 DLS：Δq=Jᵀ(JJᵀ+λ²I)⁻¹e；奇异方向增益 σ/(σ²+λ²)&#10;带限位：最小化 ||W½(JΔq−e)||²+λ²||Δq||²，且 q_min−q≤Δq≤q_max−q\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mi>Δ</mi><mi>q</mi><mo>=</mo><msup><mi>J</mi><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup><mo stretchy=\"false\">(</mo><mi>J</mi><msup><mi>J</mi><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup><mi>I</mi><msup><mo stretchy=\"false\">)</mo><mrow><mo>−</mo><mn>1</mn></mrow></msup><mi>e</mi><mo>,</mo><mspace width=\"1em\" /><mi>g</mi><mo stretchy=\"false\">(</mo><mi>σ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mfrac><mrow><mi>σ</mi></mrow><mrow><msup><mi>σ</mi><mn>2</mn></msup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup></mrow></mfrac></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mo>min</mo><mrow><mi>Δ</mi><mi>q</mi></mrow></msub><mtext> </mtext><mo fence=\"false\" stretchy=\"false\">‖</mo><msup><mi>W</mi><mrow><mn>1</mn><mo>/</mo><mn>2</mn></mrow></msup><mo stretchy=\"false\">(</mo><mi>J</mi><mi>Δ</mi><mi>q</mi><mo>−</mo><mi>e</mi><mo stretchy=\"false\">)</mo><msup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msup><mo>+</mo><msup><mi>λ</mi><mn>2</mn></msup><mo fence=\"false\" stretchy=\"false\">‖</mo><mi>Δ</mi><mi>q</mi><msup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msup><mo>,</mo><mspace width=\"1em\" /><msub><mi>q</mi><mrow><mo>min</mo></mrow></msub><mo>−</mo><mi>q</mi><mo>≤</mo><mi>Δ</mi><mi>q</mi><mo>≤</mo><msub><mi>q</mi><mrow><mo>max</mo></mrow></msub><mo>−</mo><mi>q</mi></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}\\Delta q=J^{\\mathsf T}(JJ^{\\mathsf T}+\\lambda^2I)^{-1}e,\\quad g(\\sigma)=\\frac{\\sigma}{\\sigma^2+\\lambda^2}\\\\ \\min_{\\Delta q}\\ \\|W^{1/2}(J\\Delta q-e)\\|^2+\\lambda^2\\|\\Delta q\\|^2,\\quad q_{\\min}-q\\leq\\Delta q\\leq q_{\\max}-q\\end{gathered}"
          },
          "plain": [
            "奇异姿态指机械臂在某些方向上的瞬时运动能力变弱或消失，例如两连杆完全伸直时的轴向变化。直接反求关节步长会放大弱方向上的误差，所以求解器需要同时照顾误差下降与步长大小。",
            "阻尼最小二乘通过惩罚过大的关节变化，让更新更平稳；关节限位则直接限定允许的小步范围。每次更新后用正运动学重新检查真实位置误差，便能判断目标还差多远以及何时停止。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "目标误差",
          "text": "目标位姿与当前 FK 结果的差"
        },
        {
          "label": "局部求解",
          "text": "利用当前 Jacobian 求关节增量"
        },
        {
          "label": "更新关节",
          "text": "控制步长并重新计算 FK"
        },
        {
          "label": "再次比较",
          "text": "误差仍大则继续迭代"
        }
      ],
      "connections": [
        "forward-kinematics",
        "coordinate-transforms"
      ],
      "sources": [
        {
          "title": "Modern Robotics · 6.2",
          "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-1-of-2/",
          "focus": "误差线性化、伪逆更新与初值对解的影响。"
        },
        {
          "title": "MIT Manipulation · Differential IK",
          "url": "https://manipulation.mit.edu/pick.html",
          "focus": "Jacobian、奇异值与两连杆奇异姿态的几何解释。"
        }
      ],
      "examplePurpose": "现有代码把两条解析分支与阻尼迭代放在一起，帮助理解多解、初值和局部误差下降的关系。",
      "flow": {
        "title": "目标误差怎样经过关节更新形成反馈闭环",
        "steps": [
          {
            "label": "计算目标误差",
            "input": "目标 p_d、当前末端 p(q)：同一坐标系的 m 维位置量",
            "operation": "将目标与当前末端结果放在同一参考系下比较，计算还需要移动的方向和距离。后续迭代会把新末端位置送回这里，更新这一轮需要缩小的误差。",
            "output": "e = p_d − p(q)：m×1 误差 → 局部运动关系"
          },
          {
            "label": "建立局部关系",
            "input": "当前 q：n×1；机构模型；任务误差 e",
            "operation": "在当前关节状态计算雅可比，把每个关节的小幅变化与末端变化联系起来。它的每一列对应一个关节，因此可用这张局部映射寻找配合移动的关节组合。",
            "output": "J(q)：m×n，连同 e → 小步求解"
          },
          {
            "label": "求解关节小步",
            "input": "J(q)、e 与关节限位、步长设置",
            "operation": "利用雅可比求出能降低误差的关节增量，并通过阻尼控制增量大小。将关节允许范围纳入求解，再把这一小步加到当前关节状态，形成新的候选姿态。",
            "output": "Δq 与 q_new：n×1 → 正运动学反馈"
          },
          {
            "label": "反馈末端位置",
            "input": "q_new 与同一机构模型",
            "operation": "用正运动学计算更新后的实际末端结果，并与目标重新比较。达到设定精度时保留当前关节解；继续求解时，把新位置和关节状态送回前面的误差计算。",
            "output": "新 p(q) 与 q → 回到第一步，或输出关节解"
          }
        ],
        "caption": "此图展示位置 IK：m 是位置维数，n 是关节数；每轮更新末端位置与局部雅可比。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "robot-ik-branches",
          "file": "robot-ik-branches.svg",
          "guideId": "inverse-kinematics",
          "sectionIndex": 0,
          "title": "同一位置目标的两条 IK 分支",
          "caption": "蓝色与橙色连杆共享基座和目标点，肘部落在目标连线的不同侧。",
          "alt": "同一机械臂的两种关节配置在平面内形成两条逆运动学分支，末端精确到达相同目标。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-ik-branches.svg"
        },
        {
          "id": "robot-ik-jacobian-step",
          "file": "robot-ik-jacobian-step.svg",
          "guideId": "inverse-kinematics",
          "sectionIndex": 1,
          "title": "Jacobian 的局部预测与实际运动",
          "caption": "右侧放大同一次关节小步：对比蓝色预测与绿色真实轨迹，再计算剩余目标误差。",
          "alt": "左侧机械臂显示关节小步，右侧放大末端变化并比较雅可比线性预测和真实正运动学轨迹。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-ik-jacobian-step.svg"
        }
      ]
    }
  },
  {
    "id": "camera-calibration",
    "category": "robotics",
    "title": "相机标定与 PnP：从像素恢复空间关系",
    "subtitle": "内参、畸变、棋盘角点、重投影误差和位姿方向一次跑通",
    "lead": "内参描述相机怎样把三维点投到图像上，PnP 则利用已知三维点和对应像素反求物体位姿。先生成一组可控的棋盘观测，再恢复参数，你会知道真实采集时每个输入到底从哪里来。",
    "level": "基础 → 实践",
    "prerequisites": "齐次变换、NumPy；安装 numpy 与 opencv-python-headless==4.13.0.92。",
    "objectives": [
      "区分内参、镜头畸变和外参",
      "跑通 calibrateCamera → solvePnP → projectPoints",
      "用像素残差和物理尺度检查结果"
    ],
    "sections": [
      {
        "title": "1 · 把投影模型写完整",
        "paragraphs": [
          "OpenCV 相机坐标通常是 x 向右、y 向下、z 向前。先把物体点变到相机系，得到 [Xc,Yc,Zc]；除以 Zc 得到归一化坐标，再通过内参矩阵得到像素。fx、fy 的单位是像素，cx、cy 是主点。镜头畸变在归一化平面上改变点的位置，常用模型包含径向 k₁、k₂、k₃ 与切向 p₁、p₂。",
          "内参标定估计 K 和畸变参数；外参表示特定一帧中标定板相对相机的关系。移动相机或标定板会改变外参，焦距、分辨率等成像设置改变时则要重新核对内参。"
        ],
        "formula": "[Xc,Yc,Zc]ᵀ = R_ct P_t + t_ct\nu = fx·Xc/Zc + cx；v = fy·Yc/Zc + cy（此式省略畸变）\nK = [[fx,0,cx],[0,fy,cy],[0,0,1]]"
      },
      {
        "title": "2 · 建立三维点与像素的一一对应",
        "paragraphs": [
          "使用 9×6 个内部角点的棋盘，格长 0.025 m。给每个角点一个物体坐标：[列×格长,行×格长,0]；图像检测则返回同一顺序的像素。这里说的是内部交点数量，外侧方格数量应为 10×7。合成例子把棋盘坐标原点平移到中心，真实拍摄可放在左上角，前后一致即可。",
          "实拍时固定焦距与图像尺寸，让棋盘覆盖中央、四角、不同距离和倾斜方向。每幅图调用 findChessboardCorners 或 findChessboardCornersSB；前者检测成功后再用 cornerSubPix 精细化位置。每个视角保存一份 objectPoints 和 imagePoints，所有图片尺寸相同。"
        ]
      },
      {
        "title": "3 · 先在合成数据上恢复内参",
        "paragraphs": [
          "脚本给定真实 fx=800、fy=810、主点 [320,240]，生成 18 个不同视角的 9×6 棋盘图像点，再把这些观测交给 calibrateCamera。它只使用角点对应关系，不需要渲染图片。输出 K 应回到设定值，随后用未参与内参求解的新位姿运行 solvePnP。",
          "本例没有加入像素噪声，因此残差会很小；把合成点改为“投影点加上标准差 0.2 像素的随机噪声”，就能观察内参和外参如何随测量误差变化。"
        ],
        "code": "import numpy as np\nimport cv2 as cv\n\nrng = np.random.default_rng(7)\nK_true = np.array([[800., 0., 320.], [0., 810., 240.], [0., 0., 1.]])\nd_true = np.array([-0.1, 0.03, 0.001, -0.0005, 0.])\nboard = np.zeros((9*6, 3), np.float32)\nboard[:, :2] = np.mgrid[0:9, 0:6].T.reshape(-1, 2)*0.025\nboard[:, :2] -= [0.1, 0.0625]\nobjects, images = [], []\nfor _ in range(18):\n    rvec = rng.uniform(-0.45, 0.45, 3)\n    tvec = np.array([rng.uniform(-0.08, 0.08), rng.uniform(-0.05, 0.05), rng.uniform(0.55, 0.85)])\n    uv, _ = cv.projectPoints(board, rvec, tvec, K_true, d_true)\n    objects.append(board.copy())\n    images.append(uv.astype(np.float32))\nrms, K, dist, _, _ = cv.calibrateCamera(objects, images, (640, 480), None, None)\nr_true = np.array([0.2, -0.1, 0.05])\nt_true = np.array([0.03, -0.02, 0.7])\nobserved, _ = cv.projectPoints(board, r_true, t_true, K_true, d_true)\nok, rvec, tvec = cv.solvePnP(board, observed, K, dist)\nassert ok\npredicted, _ = cv.projectPoints(board, rvec, tvec, K, dist)\npixel_rms = np.sqrt(np.mean(np.sum((predicted-observed).reshape(-1, 2)**2, axis=1)))\nprint(\"fx, fy, cx, cy:\", np.round([K[0, 0], K[1, 1], K[0, 2], K[1, 2]], 3))\nprint(\"board origin in camera:\", np.round(tvec.ravel(), 6))\nR, _ = cv.Rodrigues(rvec)\nprint(\"camera origin in board:\", np.round((-R.T @ tvec).ravel(), 6))\nprint(\"calibration / PnP RMS pixels:\", rms, pixel_rms)\nassert np.max(np.abs(K-K_true)) < 0.01\nassert np.linalg.norm(tvec.ravel()-t_true) < 1e-5\n",
        "codeLanguage": "python",
        "expected": "fx, fy, cx, cy: [800. 810. 320. 240.]\nboard origin in camera: [ 0.03 -0.02  0.7 ]\ncamera origin in board: [-0.101895 -0.115673 -0.683767]\ncalibration / PnP RMS pixels: 1.0021206528110466e-05 2.9365553e-06"
      },
      {
        "title": "4 · 读懂 solvePnP 的输出方向",
        "paragraphs": [
          "solvePnP 返回 rvec、tvec，使 P_camera=R P_object+t。rvec 是轴角旋转向量：方向是转轴，模长是弧度角；用 Rodrigues 把它转成矩阵。tvec 是物体坐标原点在相机里的位置，所以本例 [0.03,−0.02,0.7] 表示棋盘中心在相机前方 0.7 m。",
          "若想知道相机在棋盘坐标里的位置，要计算 −Rᵀt。直接给 tvec 加负号只在旋转为单位矩阵时才对。棋盘角点以米建模，tvec 就以米输出；格长误写成 25 而不是 0.025，平移结果会整体放大 1000 倍。"
        ],
        "formula": "T_ct = [[Rodrigues(rvec),tvec],[0 0 0,1]]\n相机原点在棋盘中：p_t(camera) = −R_ctᵀ t_ct"
      },
      {
        "title": "5 · 让误差告诉你该重拍哪张图",
        "paragraphs": [
          "用 projectPoints 将估计位姿下的三维角点投回图像，逐点与实测角点作差，计算 sqrt(mean(du²+dv²))，这才是每个角点二维距离的 RMS。将残差画成箭头：边缘呈规律弯曲可能是畸变模型或覆盖不足，单个点突增则检查检测和编号。",
          "保留几张没有参与内参拟合的图，用固定 K、dist 求 PnP 后再算残差。比较中心与边缘、近处与远处，而不是只看一个总体分数。图像等比例缩放 s 倍时，fx、fy、cx、cy 同乘 s；若先裁剪，还要从主点坐标减去裁剪起点。"
        ]
      },
      {
        "title": "6 · 将视觉结果接回机器人",
        "paragraphs": [
          "PnP 得到的是棋盘到相机的 T_ct；坐标变换章节给出相机到基座的 T_bc，两者相乘就是基座中的棋盘位姿 T_bt=T_bc T_ct。若相机装在机械臂上，T_bc 随机械臂运动，固定不变的是夹爪到相机的安装关系，这正是手眼标定要估计的量。",
          "实际保存时一起记录 K、dist、图像尺寸、格长和坐标原点。重用标定结果时检查这几项，就能把“像素检测正确、空间位置却不对”的问题逐层定位。"
        ]
      }
    ],
    "exercise": {
      "question": "无畸变相机的 fx=fy=800、cx=320、cy=240。一个相机坐标点 [0.1,0.05,1] m 投到哪里？若整张图缩小到原来一半，内参与像素坐标如何变化？",
      "answer": "u=800×0.1/1+320=400，v=800×0.05/1+240=280。缩小后 fx=fy=400，cx=160、cy=120，同一点投影为 [200,140]。三维位置与以米表示的 tvec 不随图像缩放而改变。"
    },
    "sources": [
      {
        "title": "OpenCV 4.13 · Camera Calibration",
        "url": "https://docs.opencv.org/4.13.0/dc/dbb/tutorial_py_calibration.html"
      },
      {
        "title": "OpenCV 4.13 · solvePnP 的位姿定义",
        "url": "https://docs.opencv.org/4.13.0/d5/d1f/calib3d_solvePnP.html"
      },
      {
        "title": "OpenCV 4.13 · calibrateCamera / projectPoints API",
        "url": "https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html"
      }
    ],
    "resourceIds": [
      "opencv-calibration",
      "mit-pose-estimation"
    ],
    "taskTitle": "生成棋盘角点，再把相机内参和棋盘位置求回来",
    "quickSteps": [
      {
        "title": "准备两个依赖",
        "text": "安装 NumPy 与 OpenCV（安装命令见下方）。这个小实验直接生成角点坐标，不需要相机、棋盘图片或下载数据。"
      },
      {
        "title": "运行合成标定",
        "text": "脚本生成 18 个角度不同的棋盘观测，用 calibrateCamera 恢复内参，再对一组新观测调用 solvePnP。"
      },
      {
        "title": "对照恢复的数值",
        "text": "fx、fy 应接近 800、810；主点应接近 [320,240]；棋盘中心应在相机坐标 [0.03,−0.02,0.7] m。"
      },
      {
        "title": "接入你拍的棋盘",
        "text": "保留求解部分，把合成 imagePoints 换成检测到的内部角点，objectPoints 换成按真实格长生成的三维点。展开“原理与推导”查看检测步骤。"
      }
    ],
    "quickResult": "恢复 K 的四个参数 [800,810,320,240]，棋盘中心 [0.03,−0.02,0.7] m；重投影误差接近 0。",
    "track": "foundation",
    "knowledge": {
      "id": "camera-calibration",
      "category": "robotics",
      "direction": "calibration",
      "title": "相机内参、外参与 PnP",
      "summary": "相机模型连接三维空间和二维像素；内参描述成像，外参描述相机与物体的相对位姿。",
      "essentials": [
        {
          "title": "空间里的点怎样落到图像像素上？",
          "text": "一个三维点变成像素，要依次经过坐标变换、深度归一化、镜头畸变和内参映射。",
          "paragraphs": [
            "先用外参把物体点变为相机点 [Xc,Yc,Zc]，再除以 Zc 得到归一化坐标 x、y。这个除法产生透视：同样大小的物体越远，在图像中越小。内参用以像素计的焦距 fx、fy 放大归一化坐标，再加主点 cx、cy。相机点的长度单位会在比值里消掉，所以仅凭一个像素位置不能知道物体究竟有多远。",
            "真实镜头通常让归一化点先发生畸变，再由内参映射到像素。径向项按到光轴的半径缩放点，产生桶形或枕形变化；切向项描述镜片不完全对齐产生的非对称偏移。畸变系数和焦距不是同一件事：改变焦距会整体改变投影尺度，而径向畸变在图像边缘通常比中心更明显，因此标定要覆盖不同半径的位置。"
          ],
          "equation": {
            "latex": "\\begin{gathered}P_c=RP_o+t,\\quad x=X_c/Z_c,\\quad y=Y_c/Z_c,\\quad r^2=x^2+y^2\\\\ s=1+k_1r^2+k_2r^4+k_3r^6\\\\ x_d=xs+2p_1xy+p_2(r^2+2x^2),\\quad y_d=ys+p_1(r^2+2y^2)+2p_2xy\\\\ \\begin{bmatrix}u\\\\v\\\\1\\end{bmatrix}=\\begin{bmatrix}f_x&0&c_x\\\\0&f_y&c_y\\\\0&0&1\\end{bmatrix}\\begin{bmatrix}x_d\\\\y_d\\\\1\\end{bmatrix}\\end{gathered}",
            "plain": "P_c=RP_o+t；x=Xc/Zc，y=Yc/Zc；r²=x²+y²\ns=1+k₁r²+k₂r⁴+k₃r⁶\nx_d=xs+2p₁xy+p₂(r²+2x²)；y_d=ys+p₁(r²+2y²)+2p₂xy\nu=fx x_d+cx；v=fy y_d+cy",
            "terms": [
              {
                "symbol": "K",
                "meaning": "由焦距 fx、fy 和主点 cx、cy 组成的内参矩阵，此处假设零斜切"
              },
              {
                "symbol": "k₁,k₂,k₃",
                "meaning": "径向畸变系数"
              },
              {
                "symbol": "p₁,p₂",
                "meaning": "切向畸变系数"
              },
              {
                "symbol": "u,v",
                "meaning": "以像素为单位的图像坐标"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"P_c=RP_o+t；x=Xc/Zc，y=Yc/Zc；r²=x²+y²&#10;s=1+k₁r²+k₂r⁴+k₃r⁶&#10;x_d=xs+2p₁xy+p₂(r²+2x²)；y_d=ys+p₁(r²+2y²)+2p₂xy&#10;u=fx x_d+cx；v=fy y_d+cy\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>P</mi><mi>c</mi></msub><mo>=</mo><mi>R</mi><msub><mi>P</mi><mi>o</mi></msub><mo>+</mo><mi>t</mi><mo>,</mo><mspace width=\"1em\" /><mi>x</mi><mo>=</mo><msub><mi>X</mi><mi>c</mi></msub><mo>/</mo><msub><mi>Z</mi><mi>c</mi></msub><mo>,</mo><mspace width=\"1em\" /><mi>y</mi><mo>=</mo><msub><mi>Y</mi><mi>c</mi></msub><mo>/</mo><msub><mi>Z</mi><mi>c</mi></msub><mo>,</mo><mspace width=\"1em\" /><msup><mi>r</mi><mn>2</mn></msup><mo>=</mo><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><msup><mi>y</mi><mn>2</mn></msup></mtd></mtr><mtr><mtd columnalign=\"center\"><mi>s</mi><mo>=</mo><mn>1</mn><mo>+</mo><msub><mi>k</mi><mn>1</mn></msub><msup><mi>r</mi><mn>2</mn></msup><mo>+</mo><msub><mi>k</mi><mn>2</mn></msub><msup><mi>r</mi><mn>4</mn></msup><mo>+</mo><msub><mi>k</mi><mn>3</mn></msub><msup><mi>r</mi><mn>6</mn></msup></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mi>x</mi><mi>d</mi></msub><mo>=</mo><mi>x</mi><mi>s</mi><mo>+</mo><mn>2</mn><msub><mi>p</mi><mn>1</mn></msub><mi>x</mi><mi>y</mi><mo>+</mo><msub><mi>p</mi><mn>2</mn></msub><mo stretchy=\"false\">(</mo><msup><mi>r</mi><mn>2</mn></msup><mo>+</mo><mn>2</mn><msup><mi>x</mi><mn>2</mn></msup><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>y</mi><mi>d</mi></msub><mo>=</mo><mi>y</mi><mi>s</mi><mo>+</mo><msub><mi>p</mi><mn>1</mn></msub><mo stretchy=\"false\">(</mo><msup><mi>r</mi><mn>2</mn></msup><mo>+</mo><mn>2</mn><msup><mi>y</mi><mn>2</mn></msup><mo stretchy=\"false\">)</mo><mo>+</mo><mn>2</mn><msub><mi>p</mi><mn>2</mn></msub><mi>x</mi><mi>y</mi></mtd></mtr><mtr><mtd columnalign=\"center\"><mo>[</mo><mtable><mtr><mtd><mi>u</mi></mtd></mtr><mtr><mtd><mi>v</mi></mtd></mtr><mtr><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>f</mi><mi>x</mi></msub></mtd><mtd><mn>0</mn></mtd><mtd><msub><mi>c</mi><mi>x</mi></msub></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><msub><mi>f</mi><mi>y</mi></msub></mtd><mtd><msub><mi>c</mi><mi>y</mi></msub></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mn>0</mn></mtd><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>x</mi><mi>d</mi></msub></mtd></mtr><mtr><mtd><msub><mi>y</mi><mi>d</mi></msub></mtd></mtr><mtr><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}P_c=RP_o+t,\\quad x=X_c/Z_c,\\quad y=Y_c/Z_c,\\quad r^2=x^2+y^2\\\\ s=1+k_1r^2+k_2r^4+k_3r^6\\\\ x_d=xs+2p_1xy+p_2(r^2+2x^2),\\quad y_d=ys+p_1(r^2+2y^2)+2p_2xy\\\\ \\begin{bmatrix}u\\\\v\\\\1\\end{bmatrix}=\\begin{bmatrix}f_x&0&c_x\\\\0&f_y&c_y\\\\0&0&1\\end{bmatrix}\\begin{bmatrix}x_d\\\\y_d\\\\1\\end{bmatrix}\\end{gathered}"
          },
          "worked": {
            "title": "为什么相同像素不等于相同深度",
            "text": "无畸变且 fx=fy=800、主点 [320,240] 时，[0.1,0.05,1] m 投影为 [400,280]；[0.2,0.1,2] m 也投到同一点，因为它们的 X/Z、Y/Z 相同。"
          },
          "plain": [
            "先用外参把物体点转换到相机坐标；外参描述物体相对相机的位置与朝向。再用横向、纵向位置除以深度，得到视线方向，距离带来的透视缩小就在这一步形成。",
            "镜头畸变描述视线经过真实镜头时的偏移，内参再用焦距和图像主点把它映射到像素。内参负责成像尺度与图像位置，外参负责物体和相机的空间关系，两者在投影链里各有作用。"
          ]
        },
        {
          "title": "怎样由角点的位置反求物体姿态？",
          "text": "内参已知后，PnP 用三维点与像素的对应关系，求物体到相机的旋转和平移。",
          "paragraphs": [
            "给定棋盘角点的三维坐标和它们在图像中的对应像素，候选位姿会把每个角点投影到一个预测位置。PnP 寻找使这些预测与观测接近的旋转和平移，多个角点共同约束同一个相机位姿。OpenCV 返回的 R、t 满足 P_camera=RP_object+t，因此 t 是物体原点在相机中的位置；相机中心在物体坐标里则是 −Rᵀt，方向不能混用。",
            "点数很少，或目标接近平面且远距离近似正视时，几何约束可能给出多个投影相近的姿态候选。平面方法可返回候选集合，再结合正深度、重投影误差、连续帧或额外非共面点选择。若把棋盘尺寸整体放大两倍，匹配像素时平移尺度也随之放大；已知物体尺寸为平移提供公制尺度。"
          ],
          "equation": {
            "latex": "\\begin{gathered}(\\hat R,\\hat t)=\\underset{R\\in SO(3),\\,t}{\\operatorname{argmin}}\\ \\sum_j\\|\\pi_{K,d}(RP_j+t)-u_j\\|^2,\\qquad C_o=-R^{\\mathsf T}t\\end{gathered}",
            "plain": "R̂,t̂ = argmin Σ_j ||π_(K,d)(R P_j+t)−u_j||²；相机中心 C_o=−Rᵀt",
            "terms": [
              {
                "symbol": "P_j / u_j",
                "meaning": "已知三维物体点与它对应的观测像素"
              },
              {
                "symbol": "π_(K,d)",
                "meaning": "包含透视、内参 K 与畸变 d 的投影函数"
              },
              {
                "symbol": "SO(3)",
                "meaning": "满足正交性且行列式为 +1 的旋转矩阵集合"
              },
              {
                "symbol": "C_o",
                "meaning": "相机中心在物体坐标系中的位置"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"R̂,t̂ = argmin Σ_j ||π_(K,d)(R P_j+t)−u_j||²；相机中心 C_o=−Rᵀt\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mo stretchy=\"false\">(</mo><mover accent=\"true\"><mi>R</mi><mo>^</mo></mover><mo>,</mo><mover accent=\"true\"><mi>t</mi><mo>^</mo></mover><mo stretchy=\"false\">)</mo><mo>=</mo><munder><mrow><mo>argmin</mo></mrow><mrow><mi>R</mi><mo>∈</mo><mi>S</mi><mi>O</mi><mo stretchy=\"false\">(</mo><mn>3</mn><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"0.167em\" /><mi>t</mi></mrow></munder><mtext> </mtext><munder><mo>∑</mo><mi>j</mi></munder><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>π</mi><mrow><mi>K</mi><mo>,</mo><mi>d</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>R</mi><msub><mi>P</mi><mi>j</mi></msub><mo>+</mo><mi>t</mi><mo stretchy=\"false\">)</mo><mo>−</mo><msub><mi>u</mi><mi>j</mi></msub><msup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msup><mo>,</mo><mspace width=\"2em\" /><msub><mi>C</mi><mi>o</mi></msub><mo>=</mo><mo>−</mo><msup><mi>R</mi><mrow><mi mathvariant=\"sans-serif\">T</mi></mrow></msup><mi>t</mi></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}(\\hat R,\\hat t)=\\underset{R\\in SO(3),\\,t}{\\operatorname{argmin}}\\ \\sum_j\\|\\pi_{K,d}(RP_j+t)-u_j\\|^2,\\qquad C_o=-R^{\\mathsf T}t\\end{gathered}"
          },
          "decision": {
            "title": "选择多解时看几何而非函数是否成功",
            "text": "返回成功代表求解得到了候选。平面多解接近时，可保留候选并比较下一帧，或加入具有高度差的已知点；“全部点在相机前方”能排除部分候选，却未必只剩一个。"
          },
          "plain": [
            "PnP 是利用三维点与像素对应关系求位置与朝向的方法。已知棋盘角点的真实位置和相机内参后，尝试一个物体姿态，就能预测各角点落在哪里；求解器调整姿态，让预测贴近观测。",
            "输出包含物体到相机的旋转和平移，平移尺度来自棋盘的真实尺寸。平面目标可能出现投影接近的多个候选，可以结合重投影误差、前一帧姿态和点的深度方向选择合适的结果。"
          ]
        },
        {
          "title": "多视角标定怎样让成像参数更明确？",
          "text": "内参标定联合估计共享的成像参数与各帧外参；PnP 则固定成像参数，只求当前姿态。",
          "paragraphs": [
            "多视角标定让同一个 K 和畸变参数解释所有照片，每张照片保留自己的 R、t。改变倾斜角、距离和图像覆盖位置，能让焦距、透视和畸变的影响更容易区分；若一直平行地拍棋盘中央，许多参数变化可能互相补偿。清晰的角点对应和准确的格长是共同基础，格长写错会直接传递到外参平移的物理尺度。",
            "重投影误差先计算每个角点二维差向量，再对平方距离取平均和平方根，单位是像素。检查时不只看总值，还要看误差是否在边缘系统增大、是否集中在个别视角。另留几张图，用固定内参单独求姿态再测残差，可以检查模型是否解释新观测。图像缩放或裁剪后，也要同步修改焦距和主点，使像素坐标定义保持一致。"
          ],
          "equation": {
            "latex": "\\begin{gathered}E_{\\mathrm{RMS}}=\\sqrt{\\frac{1}{N}\\sum_{j=1}^{N}\\left[(\\hat u_j-u_j)^2+(\\hat v_j-v_j)^2\\right]},\\qquad f_x^{\\prime}=sf_x,\\quad c_x^{\\prime}=s(c_x-u_0)\\end{gathered}",
            "plain": "RMS=√(Σ_j[(û_j−u_j)²+(v̂_j−v_j)²]/N)\n先从 x=u₀ 裁剪、再缩放 s 倍：fx′=s fx；cx′=s(cx−u₀)",
            "terms": [
              {
                "symbol": "N",
                "meaning": "被统计的角点数量，分母不是两倍的坐标数量"
              },
              {
                "symbol": "û_j,v̂_j",
                "meaning": "估计参数产生的预测像素"
              },
              {
                "symbol": "s / u₀",
                "meaning": "图像缩放比例与裁剪前的水平起点；垂直方向同理"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"RMS=√(Σ_j[(û_j−u_j)²+(v̂_j−v_j)²]/N)&#10;先从 x=u₀ 裁剪、再缩放 s 倍：fx′=s fx；cx′=s(cx−u₀)\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>E</mi><mrow><mrow><mi mathvariant=\"normal\">R</mi><mi mathvariant=\"normal\">M</mi><mi mathvariant=\"normal\">S</mi></mrow></mrow></msub><mo>=</mo><msqrt><mrow><mfrac><mrow><mn>1</mn></mrow><mrow><mi>N</mi></mrow></mfrac><msubsup><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>N</mi></mrow></msubsup><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo stretchy=\"false\">(</mo><msub><mover accent=\"true\"><mi>u</mi><mo>^</mo></mover><mi>j</mi></msub><mo>−</mo><msub><mi>u</mi><mi>j</mi></msub><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo>+</mo><mo stretchy=\"false\">(</mo><msub><mover accent=\"true\"><mi>v</mi><mo>^</mo></mover><mi>j</mi></msub><mo>−</mo><msub><mi>v</mi><mi>j</mi></msub><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></msqrt><mo>,</mo><mspace width=\"2em\" /><msubsup><mi>f</mi><mi>x</mi><mrow><mi>′</mi></mrow></msubsup><mo>=</mo><mi>s</mi><msub><mi>f</mi><mi>x</mi></msub><mo>,</mo><mspace width=\"1em\" /><msubsup><mi>c</mi><mi>x</mi><mrow><mi>′</mi></mrow></msubsup><mo>=</mo><mi>s</mi><mo stretchy=\"false\">(</mo><msub><mi>c</mi><mi>x</mi></msub><mo>−</mo><msub><mi>u</mi><mn>0</mn></msub><mo stretchy=\"false\">)</mo></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}E_{\\mathrm{RMS}}=\\sqrt{\\frac{1}{N}\\sum_{j=1}^{N}\\left[(\\hat u_j-u_j)^2+(\\hat v_j-v_j)^2\\right]},\\qquad f_x^{\\prime}=sf_x,\\quad c_x^{\\prime}=s(c_x-u_0)\\end{gathered}"
          },
          "worked": {
            "title": "检查同一成像模型的缩放",
            "text": "640×480 图像等比例减半且不裁剪，fx=800、fy=810、主点 [320,240] 变为 [400,405,160,120]；以米表示的三维位置与外参平移不变。"
          },
          "plain": [
            "内参标定让多张照片共用一套成像参数，同时为每张照片求自己的物体姿态。改变棋盘倾斜、距离和图像覆盖位置，能分别显现透视与镜头畸变的影响，从而更清楚地确定各项参数。",
            "重投影误差就是预测角点与实测角点在图像中的距离。检查各视角和图像边缘的误差，再用留出的照片复查，就能看出同一成像模型对不同观测的解释情况，并定位需要调整的数据。"
          ]
        }
      ],
      "comparison": {
        "headers": [
          "量或任务",
          "回答的问题",
          "典型内容"
        ],
        "rows": [
          [
            "内参",
            "怎样成像",
            "fx、fy、cx、cy"
          ],
          [
            "畸变",
            "镜头怎样偏离针孔模型",
            "径向与切向畸变系数"
          ],
          [
            "外参",
            "物体相对相机在哪里",
            "旋转 R、平移 t"
          ],
          [
            "PnP",
            "怎样求当前外参",
            "已知内参与三维—像素对应"
          ]
        ]
      },
      "connections": [
        "coordinate-transforms",
        "hand-eye-calibration"
      ],
      "sources": [
        {
          "title": "OpenCV · Camera Calibration",
          "url": "https://docs.opencv.org/4.13.0/dc/dbb/tutorial_py_calibration.html",
          "focus": "内参、畸变、棋盘角点与重投影误差。"
        },
        {
          "title": "OpenCV · Perspective-n-Point",
          "url": "https://docs.opencv.org/4.13.0/d5/d1f/calib3d_solvePnP.html",
          "focus": "PnP 的输入、物体到相机的输出方向及投影模型。"
        },
        {
          "title": "Zhang · A Flexible New Technique for Camera Calibration",
          "url": "https://www.microsoft.com/en-us/research/publication/a-flexible-new-technique-for-camera-calibration/",
          "focus": "论文记录与作者公开版本"
        },
        {
          "title": "作者技术报告 · 几何推导与完整实验",
          "url": "https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr98-71.pdf",
          "focus": "§2–3 单应约束与求解；§4 视图退化；表 1 联合优化；§5.3 板面误差"
        }
      ],
      "examplePurpose": "现有合成棋盘代码先恢复内参，再单独求新视角的外参，直接区分标定与 PnP 的职责。",
      "flow": {
        "title": "棋盘角点怎样变成可验证的相机位姿",
        "steps": [
          {
            "label": "建立角点对应",
            "input": "多视角图像；按真实格长定义的棋盘三维点",
            "operation": "在每张照片中找到棋盘内部角点，并按一致顺序与棋盘上的三维位置配对。保留图像尺寸和格长，使每个像素观测都有确定的物体点与物理尺度。",
            "output": "各视角 N×3 三维点与 N×2 像素点 → 内参标定"
          },
          {
            "label": "估计成像参数",
            "input": "多视角角点对应与统一图像尺寸",
            "operation": "联合调整一套共享内参、畸变参数和每张照片的棋盘姿态，让所有角点的预测像素接近观测。不同角度与覆盖位置共同约束同一个相机成像模型。",
            "output": "K：3×3；畸变系数 d → 新视角位姿求解"
          },
          {
            "label": "求当前板位姿",
            "input": "K、d；新视角 N×3 与 N×2 角点对应",
            "operation": "固定已得到的成像参数，用 PnP 调整当前棋盘相对相机的旋转和平移。三维点的真实尺寸为平移提供尺度，输出方向统一为棋盘坐标到相机坐标。",
            "output": "R：3×3、t：3×1，组成 T_ct → 重投影检查"
          },
          {
            "label": "比较重投影",
            "input": "T_ct、K、d、棋盘点与观测像素",
            "operation": "将棋盘点经过估计的位姿和成像模型重新投到图像，与实测角点逐一比较。记录各点的像素差和整体均方根误差，再看不同区域与视角的误差分布。",
            "output": "像素残差与 RMS → 判断拟合及复查观测"
          }
        ],
        "caption": "标定确定共享的成像参数；随后 PnP 求当前棋盘→相机位姿，真实格长决定平移尺度。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "robot-camera-pinhole",
          "file": "robot-camera-pinhole.svg",
          "guideId": "camera-calibration",
          "sectionIndex": 0,
          "title": "针孔模型中的深度归一化",
          "caption": "沿橙色视线看空间点与蓝色像点，相似三角形给出像点高度与深度的关系。",
          "alt": "相机光心、前方虚像平面和空间点组成相似三角形，展示深度与焦距对投影的影响。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-camera-pinhole.svg"
        },
        {
          "id": "robot-camera-pnp",
          "file": "robot-camera-pnp.svg",
          "guideId": "camera-calibration",
          "sectionIndex": 1,
          "title": "三维角点与像素如何约束 PnP",
          "caption": "对齐左右两侧相同编号的点，PnP 寻找让它们投影吻合的物体到相机变换。",
          "alt": "左侧棋盘中的已知三维角点与右侧图像像素一一对应，四种颜色区分点的身份。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-camera-pnp.svg"
        }
      ],
      "readings": {
        "title": "从投影公式，读到 Zhang 标定方法",
        "intro": "把多视图约束、参数初值与像素优化连起来，理解内参和畸变究竟如何从照片得到。",
        "overview": {
          "columns": [
            "论文",
            "要解决的问题",
            "方法变化"
          ],
          "rows": [
            [
              "Zhang 相机标定",
              "用已知平板和未知拍摄姿态，怎样恢复内参与畸变？",
              "从多视图单应约束求初值，再联合优化所有角点重投影误差。"
            ]
          ]
        },
        "lessons": [
          {
            "id": "zhang-calibration",
            "title": "Zhang：一块平板如何求出相机内参",
            "kicker": "2000 · 相机标定 · 从几何约束到像素误差",
            "summary": "同一组平面点，从不同倾角拍摄，提供了相机内部几何的共同约束。论文把这件事拆成单应矩阵、内参初值和联合优化。",
            "sections": [
              {
                "title": "已知的是平板尺寸和角点像素",
                "paragraphs": [
                  "每张图像提供两组一一对应的数：标定板上已知的点坐标 (X,Y,0)，以及检测到的像素 (u,v)。板到相机的姿态随照片变化，相机内参 K 在全部照片中共享。要解的是焦距 fx、fy，主点 cx、cy，像素轴斜切量，以及每张图的旋转、平移和镜头畸变。",
                  "板上长度单位会传给平移量：输入毫米，输出的平移也是毫米。角点编号必须表示同一个物理点，才能建立正确的空间—像素对应。"
                ]
              },
              {
                "title": "平面让投影变成一个 3×3 矩阵",
                "paragraphs": [
                  "因为全部点的 Z=0，投影可以写成 s[u,v,1]ᵀ=H[X,Y,1]ᵀ，其中 H=K[r₁,r₂,t]。先用角点对应估计每张图的单应矩阵 H，相当于暂时把相机参数和板姿态压缩成一个映射。",
                  "旋转矩阵的前两列必须互相垂直、长度相同。把这两个条件代回 H，每张图就给出两条关于内参的约束。一般需要 3 个不同倾角的视图；使用 2 图时，论文额外固定像素轴斜切量为 0。"
                ]
              },
              {
                "title": "线性解负责起点，重投影负责精修",
                "paragraphs": [
                  "把多张图的约束堆起来，用奇异值分解求 K 的初值，再从各个 H 恢复板姿态。接着估计径向畸变：离主点越远的点，按 r² 和 r⁴ 项产生不同位移。",
                  "最后共同调整内参、两项畸变和所有姿态，让预测角点尽量接近实际像素。这里的目标是所有角点重投影距离的平方和，因此优化结果直接对应图像上能看到的误差。"
                ]
              },
              {
                "title": "改变倾角为何比平移更有信息",
                "paragraphs": [
                  "只把平板左右移动，或者保持板面平行，产生的内参约束会重复。绕不同方向倾斜，才能让焦距、主点和姿态在不同投影中被共同确定。让角点覆盖图像边缘，还能更清楚地观测径向畸变。",
                  "板面平整度进入了模型本身：板弯曲时，真实 Z 已经不为 0；继续用平面模型拟合，优化器会把板形变化吸收到焦距和畸变里。"
                ]
              },
              {
                "title": "怎样读论文里的误差表",
                "paragraphs": [
                  "作者公开技术报告的 5 图实验中，联合优化把角点重投影 RMS 从 0.881 降到 0.335 像素。它回答的是预测角点是否贴合图像。另一列参数标准差则显示，更多视图降低了估计不确定性。",
                  "读这组结果时，可以分别观察像素残差和参数稳定性：前者检查拟合，后者检查换一组视图后 K 是否仍相近。两项对应了标定质量的不同部分。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "测量输入",
                  "平面点 (X,Y,0) 与各图像像素 (u,v) 的对应；相机内参跨视图共享"
                ],
                [
                  "未知参数",
                  "5 个内参、各视图 R/t，以及径向畸变 k₁/k₂"
                ],
                [
                  "中间表示",
                  "每张图一个单应矩阵 H=K[r₁,r₂,t]"
                ],
                [
                  "求解目标",
                  "旋转正交约束给初值；联合最小化像素重投影平方误差"
                ],
                [
                  "输出用途",
                  "K 和畸变用于像素几何；每张图 R/t 把板坐标转换到相机坐标"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "角点对应",
                "input": "已知板尺寸 + 多倾角图像",
                "output": "空间点—像素点配对"
              },
              {
                "label": "单应与约束",
                "input": "每张图的对应点",
                "output": "H 及共享内参 K 初值"
              },
              {
                "label": "联合优化",
                "input": "K、板姿态、畸变初值",
                "output": "重投影误差最小的参数"
              },
              {
                "label": "参数检验",
                "input": "多视图残差与子集解",
                "output": "像素拟合和参数稳定性"
              }
            ],
            "takeaway": "平板的已知尺寸提供度量，不同倾角提供独立约束，联合重投影优化把代数初值变成像素意义上的标定结果。",
            "sources": [
              {
                "title": "Zhang · A Flexible New Technique for Camera Calibration",
                "url": "https://www.microsoft.com/en-us/research/publication/a-flexible-new-technique-for-camera-calibration/",
                "focus": "论文记录与作者公开版本"
              },
              {
                "title": "作者技术报告 · 几何推导与完整实验",
                "url": "https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr98-71.pdf",
                "focus": "§2–3 单应约束与求解；§4 视图退化；表 1 联合优化；§5.3 板面误差"
              }
            ]
          }
        ]
      }
    }
  },
  {
    "id": "hand-eye-calibration",
    "category": "robotics",
    "title": "手眼标定：把 AX = XB 变成可检查的数据流",
    "subtitle": "眼在手上配置，逐项对齐 OpenCV 输入、输出与留出验证",
    "lead": "相机刚性安装在夹爪上，标定板固定在桌面。让机械臂从不同姿态观察它，就能求出相机与夹爪之间固定的变换。关键是把每一帧的机器人位姿和视觉位姿成对保存，再沿同一条坐标链检查结果。",
    "level": "实践",
    "prerequisites": "坐标变换、相机内参标定与 solvePnP；安装 numpy 与 opencv-python-headless==4.13.0.92。",
    "objectives": [
      "推导眼在手上的 AX=XB",
      "准确准备 calibrateHandEye 的四组输入",
      "用未参与拟合的姿态验证固定标定板的一致性"
    ],
    "sections": [
      {
        "title": "1 · 固定四个坐标系与两个刚性关系",
        "paragraphs": [
          "定义 b=机器人基座、g=夹爪、c=相机、t=标定板。Gᵢ=T_bgᵢ 来自机器人 FK 或控制器，Cᵢ=T_ctᵢ 来自该帧的 solvePnP。要求解的是 X=T_gc，即把相机坐标转为夹爪坐标。标定板固定在环境中，所以 Y=T_bt 对所有采样保持不变。",
          "每帧都满足 Gᵢ X Cᵢ=Y。先把这条等式写在记录表旁边，再填写矩阵；沿着 target→camera→gripper→base 走一遍，方向就清楚了。夹爪 frame 可以是法兰，也可以是已定义的 TCP，但所有样本必须使用同一个 frame。"
        ],
        "formula": "Gᵢ = T_bgᵢ；Cᵢ = T_ctᵢ；X = T_gc；Y = T_bt\nGᵢ X Cᵢ = Y"
      },
      {
        "title": "2 · 消去未知的标定板位置",
        "paragraphs": [
          "取两个时刻 i、j：GᵢXCᵢ=GⱼXCⱼ。左乘 Gⱼ⁻¹，右乘 Cᵢ⁻¹，就得到 A X=X B，其中 A=Gⱼ⁻¹Gᵢ、B=CⱼCᵢ⁻¹。A、B 是同一次相对运动在夹爪与相机下的表达，X 连接了这两种表达。",
          "从旋转部分看 R_A R_X=R_X R_B；得到 R_X 后，平移满足 (R_A−I)t_X=R_X t_B−t_A。OpenCV 的 PARK 等方法负责从多组运动估计 X，我们用合成例子检验整个方向约定。"
        ],
        "formula": "A = Gⱼ⁻¹Gᵢ；B = CⱼCᵢ⁻¹\nAX = XB"
      },
      {
        "title": "3 · 把采集数据对齐到函数输入",
        "paragraphs": [
          "calibrateHandEye 的 R_gripper2base、t_gripper2base 取自 Gᵢ；R_target2cam、t_target2cam 取自 Cᵢ。返回的 R_cam2gripper、t_cam2gripper 组成 X。这里的输入是每一帧的绝对位姿列表，函数内部构造相对运动；不要再把 A、B 代入这四个参数。",
          "采集时先完成相机内参标定，固定标定板，移动机械臂到新姿态并等待稳定，然后成对记录关节/FK 与图像。以多种不平行轴的转动改变观察方向，同时改变位置、距离和图像覆盖。可以从约 20 个清晰视角开始，再根据留出误差补足薄弱方向。纯平移或反复绕同一轴转动，无法提供同样充分的约束。"
        ]
      },
      {
        "title": "4 · 不用真机，先恢复一组已知安装参数",
        "paragraphs": [
          "下方先设定相机在夹爪中的位置 [0.04,−0.02,0.1] m 和一个非零旋转，再生成 24 组 G 与满足 C=X⁻¹G⁻¹Y 的视觉位姿。前 18 组参与求解，后 6 组只用于验证。它检验矩阵方向、API 调用和数值求解；接真机时用实际 FK 与 PnP 结果替换 G、C 的生成部分。"
        ],
        "code": "import numpy as np\nimport cv2 as cv\n\ndef pose(rvec, p):\n    H = np.eye(4)\n    H[:3, :3] = cv.Rodrigues(np.asarray(rvec, dtype=float))[0]\n    H[:3, 3] = p\n    return H\n\ndef inverse(H):\n    out = np.eye(4)\n    out[:3, :3] = H[:3, :3].T\n    out[:3, 3] = -out[:3, :3] @ H[:3, 3]\n    return out\n\nrng = np.random.default_rng(42)\nX = pose([0.2, -0.1, 0.15], [0.04, -0.02, 0.1])  # gripper <- camera\nY = pose([0.1, 0.2, -0.2], [0.5, 0.1, 1.2])       # base <- target\nG, C = [], []\nfor _ in range(24):\n    g = pose(rng.uniform(-0.65, 0.65, 3),\n             np.array([0.3, 0.1, 0.4])+rng.uniform(-0.12, 0.12, 3))\n    c = inverse(X) @ inverse(g) @ Y\n    G.append(g)\n    C.append(c)\n\n# The last six poses are held out from the solve.\ntrain = 18\nR, t = cv.calibrateHandEye(\n    [h[:3, :3] for h in G[:train]], [h[:3, 3] for h in G[:train]],\n    [h[:3, :3] for h in C[:train]], [h[:3, 3] for h in C[:train]],\n    method=cv.CALIB_HAND_EYE_PARK)\nX_hat = np.eye(4)\nX_hat[:3, :3], X_hat[:3, 3] = R, t.ravel()\nclosure = [inverse(Y) @ g @ X_hat @ c for g, c in zip(G[train:], C[train:])]\nposition_errors = [np.linalg.norm(h[:3, 3]) for h in closure]\nrotation_errors = [np.linalg.norm(cv.Rodrigues(h[:3, :3])[0]) for h in closure]\nA = inverse(G[1]) @ G[0]\nB = C[1] @ inverse(C[0])\nprint(\"camera origin in gripper:\", np.round(t.ravel(), 6))\nprint(\"AX-XB norm:\", np.linalg.norm(A @ X_hat-X_hat @ B))\nprint(\"held-out max position error:\", max(position_errors))\nprint(\"held-out max rotation error radians:\", max(rotation_errors))\nassert np.linalg.norm(X_hat-X) < 1e-8\nassert max(position_errors) < 1e-8\n",
        "codeLanguage": "python",
        "expected": "camera origin in gripper: [ 0.04 -0.02  0.1 ]\nAX-XB norm: 7.209044095414324e-16\nheld-out max position error: 5.809603230295956e-16\nheld-out max rotation error radians: 0.0"
      },
      {
        "title": "5 · 验证固定标定板是否真的固定",
        "paragraphs": [
          "真实实验通常不知道 Y 的真值，可先用训练姿态计算 Yᵢ=GᵢX̂Cᵢ，取一个参考姿态或估计统一的平均板位姿，再检查留出姿态相对参考的平移与旋转偏差。平移误差用米或毫米，旋转误差用相对旋转矩阵对应的转角；分别报告均值、最大值和随机器人姿态的变化。",
          "再把标定板上几个已知点变换到基座，比较不同视角是否重合。像素重投影误差小只说明 PnP 对当前图像拟合得好，整条机器人坐标链仍需要这项跨姿态验证。留出姿态最好包含训练中较少覆盖的方向和距离。"
        ],
        "formula": "Ŷᵢ = Gᵢ X̂ Cᵢ\nEᵢ = Y_ref⁻¹ Ŷᵢ；位置偏差 = ||t(Eᵢ)||\n旋转偏差 = ||Rodrigues(R(Eᵢ))||"
      },
      {
        "title": "6 · 按误差形状排查数据问题",
        "paragraphs": [
          "误差整体放大约 1000 倍，先对齐机器人平移与棋盘格长的单位。误差随着腕部转角系统性变化，检查机器人报告的是 base→tool 还是 tool→base，以及记录的是法兰还是 TCP。误差在运动较快时变大，检查图像与机器人状态的时间戳并重新采集静止样本。",
          "旋转数据若来自控制器的欧拉角，按它规定的轴顺序和内外旋约定转换；若来自旋转向量，用 Rodrigues；二者不能因为都有三个数字就互换。最后把估计的 X 接回 T_bc=G X，观察相机位置是否与真实安装接近，再用独立标定板位置复查。"
        ]
      }
    ],
    "exercise": {
      "question": "为什么只有平移的采集序列无法把相机安装位置 t_X 求完整？求出 X 后，第 k 帧中相机看到点 p_c，应怎样变到基座？",
      "answer": "纯平移时 R_A=I，平移方程左侧 (R_A−I)t_X 恒为零，t_X 没有进入有效约束，因此无法从这些运动辨识安装平移。加入不同轴的旋转后，这个位置偏移才会产生可观测的位移变化。变换点时使用齐次列向量：p_b=G_k X p_c。"
    },
    "sources": [
      {
        "title": "OpenCV 4.13 · calibrateHandEye 及 AX=XB 推导",
        "url": "https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html"
      },
      {
        "title": "OpenCV 4.13 · PnP 的 target→camera 约定",
        "url": "https://docs.opencv.org/4.13.0/d5/d1f/calib3d_solvePnP.html"
      }
    ],
    "resourceIds": [
      "opencv-calibration",
      "mit-pose-estimation",
      "modern-rigid-transforms"
    ],
    "taskTitle": "从多组机械臂和相机位姿，求出相机装在夹爪哪里",
    "quickSteps": [
      {
        "title": "认准输入和输出",
        "text": "每组输入包括夹爪→基座 G 与标定板→相机 C；输出 X 是相机→夹爪。安装 NumPy 与 OpenCV（安装命令见下方）。"
      },
      {
        "title": "运行已知答案的合成例子",
        "text": "脚本先把真实安装位置设为 [0.04,−0.02,0.1] m，再生成 24 组姿态。只拿前 18 组求解，留出 6 组检验。"
      },
      {
        "title": "查看位置与闭环误差",
        "text": "输出应恢复设定的安装位置。AX−XB 和留出姿态误差应接近零，说明输入方向与求解链条正确。"
      },
      {
        "title": "替换成自己的采集数据",
        "text": "用机器人 FK 填 G，用同一时刻的 solvePnP 结果填 C，保留求解和验证部分。展开“原理与推导”中的采集步骤查看多轴转动、单位与时间戳的处理。"
      }
    ],
    "quickResult": "相机在夹爪坐标中的安装位置为 [0.04,−0.02,0.1] m，6 组留出数据的闭环位置误差约 6e−16 m。",
    "track": "foundation",
    "knowledge": {
      "id": "hand-eye-calibration",
      "category": "robotics",
      "direction": "calibration",
      "title": "手眼标定与 AX = XB",
      "summary": "手眼标定估计机器人与相机之间固定的安装变换，使视觉测量能进入机器人的运动坐标链。",
      "essentials": [
        {
          "title": "相机和机械臂之间还缺哪段关系？",
          "text": "眼在手上配置把相机固定在夹爪、标定板固定在环境；固定安装量 X 连接机器人与视觉位姿。",
          "paragraphs": [
            "用 b、g、c、t 分别表示基座、夹爪、相机和标定板。机器人给出 Gᵢ=T_bg，即夹爪坐标到基座坐标；PnP 给出 Cᵢ=T_ct，即标定板坐标到相机坐标。未知 X=T_gc 把相机坐标变到夹爪，所以从标定板出发，依次经过 Cᵢ、X、Gᵢ，就到达基座。标定板固定，使这条链的结果 Y=T_bt 在所有帧都相同。我们不需要预先测量标定板到基座的关系。",
            "这条等式要求每一对数据描述同一个机器人姿态。图像与关节状态配错时，即使各自都准确，也无法由一个固定安装变换解释。夹爪参考系可以选法兰，也可以选已定义的工具中心，但整批数据不能混用；机器人平移和棋盘格长还要使用同一种长度单位。这样 X 的位置与朝向才会对应一个真实、固定的安装关系。"
          ],
          "equation": {
            "latex": "\\begin{gathered}G_iXC_i=Y,\\qquad G_i={}^{b}T_g^{(i)},\\quad C_i={}^{c}T_t^{(i)},\\quad X={}^{g}T_c,\\quad Y={}^{b}T_t\\end{gathered}",
            "plain": "Gᵢ X Cᵢ=Y；Gᵢ=T_bgᵢ，Cᵢ=T_ctᵢ，X=T_gc，Y=T_bt",
            "terms": [
              {
                "symbol": "Gᵢ",
                "meaning": "第 i 帧的夹爪→基座变换，由机器人 FK 或控制器得到"
              },
              {
                "symbol": "Cᵢ",
                "meaning": "同一帧的标定板→相机变换，由 PnP 得到"
              },
              {
                "symbol": "X",
                "meaning": "要估计的相机→夹爪固定安装变换"
              },
              {
                "symbol": "Y",
                "meaning": "固定标定板相对基座的位姿"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Gᵢ X Cᵢ=Y；Gᵢ=T_bgᵢ，Cᵢ=T_ctᵢ，X=T_gc，Y=T_bt\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>G</mi><mi>i</mi></msub><mi>X</mi><msub><mi>C</mi><mi>i</mi></msub><mo>=</mo><mi>Y</mi><mo>,</mo><mspace width=\"2em\" /><msub><mi>G</mi><mi>i</mi></msub><mo>=</mo><msup><mrow /><mrow><mi>b</mi></mrow></msup><msubsup><mi>T</mi><mi>g</mi><mrow><mo stretchy=\"false\">(</mo><mi>i</mi><mo stretchy=\"false\">)</mo></mrow></msubsup><mo>,</mo><mspace width=\"1em\" /><msub><mi>C</mi><mi>i</mi></msub><mo>=</mo><msup><mrow /><mrow><mi>c</mi></mrow></msup><msubsup><mi>T</mi><mi>t</mi><mrow><mo stretchy=\"false\">(</mo><mi>i</mi><mo stretchy=\"false\">)</mo></mrow></msubsup><mo>,</mo><mspace width=\"1em\" /><mi>X</mi><mo>=</mo><msup><mrow /><mrow><mi>g</mi></mrow></msup><msub><mi>T</mi><mi>c</mi></msub><mo>,</mo><mspace width=\"1em\" /><mi>Y</mi><mo>=</mo><msup><mrow /><mrow><mi>b</mi></mrow></msup><msub><mi>T</mi><mi>t</mi></msub></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}G_iXC_i=Y,\\qquad G_i={}^{b}T_g^{(i)},\\quad C_i={}^{c}T_t^{(i)},\\quad X={}^{g}T_c,\\quad Y={}^{b}T_t\\end{gathered}"
          },
          "decision": {
            "title": "OpenCV 接收每帧绝对位姿",
            "text": "calibrateHandEye 的 gripper2base 输入 Gᵢ，target2cam 输入 Cᵢ，返回 cam2gripper 即 X。相对运动由函数内部构造，无需预先把下面的 A、B 填进去。"
          },
          "plain": [
            "眼在手上指相机固定在夹爪上。机器人知道夹爪相对基座的位置与朝向，合称位姿；相机通过棋盘得到标定板相对镜头的位姿。手眼标定补上相机到夹爪的固定安装关系，把两边的测量接起来。",
            "把标定板固定在桌面后，每次观测都能沿标定板、相机、夹爪、基座这条链转换。虽然夹爪和相机一起移动，链条最终算出的标定板基座位姿应保持一致，这给安装关系提供了约束。"
          ]
        },
        {
          "title": "两次观测怎样约束同一个安装关系？",
          "text": "比较两个时刻的闭合链，就能在不知道标定板基座位置的情况下估计手眼关系。",
          "paragraphs": [
            "取第 i、j 帧，让 GᵢXCᵢ=GⱼXCⱼ。左乘 Gᵢ 的逆，再右乘 Cⱼ 的逆，得到 XCᵢCⱼ⁻¹=Gᵢ⁻¹GⱼX。因此定义 A=Gᵢ⁻¹Gⱼ、B=CᵢCⱼ⁻¹，就得到 AX=XB。两边描述同一次相对运动在不同参考系下的表达，X 把它们对应起来。这里每个逆和乘法位置都由代数消元决定，不能只凭名字猜方向。平移和旋转同时参与组合，也不能把两侧的顺序分别按直觉调换。",
            "把齐次矩阵分成旋转和平移，可先看到 R_AR_X=R_XR_B：同一运动的旋转轴，在两套坐标中被 R_X 联系起来。利用多组旋转估计 R_X 后，剩余平移方程对 t_X 是线性的，可以把各组方程堆叠求最小二乘。这解释了分步方法为何先求安装朝向再求偏移，也解释了旋转观测不足为什么会影响平移估计。"
          ],
          "equation": {
            "latex": "\\begin{gathered}A=G_i^{-1}G_j,\\qquad B=C_iC_j^{-1},\\qquad AX=XB\\\\ R_AR_X=R_XR_B,\\qquad (R_A-I)t_X=R_Xt_B-t_A\\end{gathered}",
            "plain": "A=Gᵢ⁻¹Gⱼ；B=CᵢCⱼ⁻¹；AX=XB\nR_A R_X=R_X R_B；(R_A−I)t_X=R_X t_B−t_A",
            "terms": [
              {
                "symbol": "A / B",
                "meaning": "同一对采样构造的机器人相对变换与相机相对变换"
              },
              {
                "symbol": "R_A,t_A / R_B,t_B",
                "meaning": "A、B 各自的旋转和平移部分"
              },
              {
                "symbol": "R_X / t_X",
                "meaning": "未知安装变换 X 的旋转与平移"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"A=Gᵢ⁻¹Gⱼ；B=CᵢCⱼ⁻¹；AX=XB&#10;R_A R_X=R_X R_B；(R_A−I)t_X=R_X t_B−t_A\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mi>A</mi><mo>=</mo><msubsup><mi>G</mi><mi>i</mi><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><msub><mi>G</mi><mi>j</mi></msub><mo>,</mo><mspace width=\"2em\" /><mi>B</mi><mo>=</mo><msub><mi>C</mi><mi>i</mi></msub><msubsup><mi>C</mi><mi>j</mi><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><mo>,</mo><mspace width=\"2em\" /><mi>A</mi><mi>X</mi><mo>=</mo><mi>X</mi><mi>B</mi></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mi>R</mi><mi>A</mi></msub><msub><mi>R</mi><mi>X</mi></msub><mo>=</mo><msub><mi>R</mi><mi>X</mi></msub><msub><mi>R</mi><mi>B</mi></msub><mo>,</mo><mspace width=\"2em\" /><mo stretchy=\"false\">(</mo><msub><mi>R</mi><mi>A</mi></msub><mo>−</mo><mi>I</mi><mo stretchy=\"false\">)</mo><msub><mi>t</mi><mi>X</mi></msub><mo>=</mo><msub><mi>R</mi><mi>X</mi></msub><msub><mi>t</mi><mi>B</mi></msub><mo>−</mo><msub><mi>t</mi><mi>A</mi></msub></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}A=G_i^{-1}G_j,\\qquad B=C_iC_j^{-1},\\qquad AX=XB\\\\ R_AR_X=R_XR_B,\\qquad (R_A-I)t_X=R_Xt_B-t_A\\end{gathered}"
          },
          "worked": {
            "title": "两种相反顺序都可以，但必须配对",
            "text": "交换 i、j 会同时把 A、B 变为逆矩阵，仍描述同一约束。只把其中一侧的相对运动取逆，就改变了问题，通常无法恢复正确的 X。"
          },
          "plain": [
            "比较两个时刻，机器人给出夹爪如何移动，相机给出自己观察到的对应运动。它们描述同一次运动在不同坐标系里的样子，固定安装关系负责把这两种表达联系起来。",
            "将两个时刻的坐标链相等，便能消去标定板在基座中的固定位置，得到 AX=XB。这里两组相对运动来自观测，未知量 X 是安装关系；多组观测一起约束它的朝向与位置。"
          ]
        },
        {
          "title": "怎样采集运动并验证安装结果？",
          "text": "采样数量之外，更关键的是运动是否给未知量提供独立约束。",
          "paragraphs": [
            "观察平移方程的左侧：纯平移运动中 R_A=I，整个系数矩阵为零，t_X 完全不受约束。对于绕一根轴的转动，沿该轴的向量不变，因此 R_A−I 仍缺少轴向信息。组合绕不同非平行轴的运动，才可能填补这些缺失方向。仅把同一方向重复采很多次，能平均部分噪声，却不能补回不存在的几何信息。",
            "验证时把未参与求解的姿态代回 Ŷᵢ=GᵢX̂Cᵢ，固定标定板应得到一致位姿。相对一个参考板位姿计算误差，分别报告平移长度和旋转角，不把米和弧度混成一个数字。若偏差随腕部朝向变化，检查坐标方向与工具参考系；若运动快时偏差变大，检查时间对齐。留出姿态能检验固定安装关系是否解释新的运动。"
          ],
          "equation": {
            "latex": "\\begin{gathered}\\begin{bmatrix}R_{A_1}-I\\\\R_{A_2}-I\\\\\\vdots\\end{bmatrix}t_X=\\begin{bmatrix}R_Xt_{B_1}-t_{A_1}\\\\R_Xt_{B_2}-t_{A_2}\\\\\\vdots\\end{bmatrix}\\\\ E_i=Y_{\\mathrm{ref}}^{-1}G_i\\hat XC_i,\\quad e_t=\\|t(E_i)\\|,\\quad e_R=\\arccos\\!\\left(\\operatorname{clip}\\!\\left(\\frac{\\operatorname{tr}R(E_i)-1}{2},-1,1\\right)\\right)\\end{gathered}",
            "plain": "将多组 (R_A−I)t_X=R_Xt_B−t_A 堆叠求解；系数需提供三个独立平移方向的约束\nEᵢ=Y_ref⁻¹GᵢX̂Cᵢ；e_t=||t(Eᵢ)||；e_R=acos(clip((tr R(Eᵢ)−1)/2,−1,1))",
            "terms": [
              {
                "symbol": "Y_ref",
                "meaning": "统一参考板位姿；真实采集可由训练观测估计"
              },
              {
                "symbol": "e_t / e_R",
                "meaning": "闭环位置误差与旋转角误差，分别以米和弧度表示"
              },
              {
                "symbol": "clip",
                "meaning": "将浮点结果截到 [−1,1]，防止 acos 因舍入误差越界"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"将多组 (R_A−I)t_X=R_Xt_B−t_A 堆叠求解；系数需提供三个独立平移方向的约束&#10;Eᵢ=Y_ref⁻¹GᵢX̂Cᵢ；e_t=||t(Eᵢ)||；e_R=acos(clip((tr R(Eᵢ)−1)/2,−1,1))\"><mrow><mtable><mtr><mtd columnalign=\"center\"><mo>[</mo><mtable><mtr><mtd><msub><mi>R</mi><mrow><msub><mi>A</mi><mn>1</mn></msub></mrow></msub><mo>−</mo><mi>I</mi></mtd></mtr><mtr><mtd><msub><mi>R</mi><mrow><msub><mi>A</mi><mn>2</mn></msub></mrow></msub><mo>−</mo><mi>I</mi></mtd></mtr><mtr><mtd><mo>⋮</mo></mtd></mtr></mtable><mo>]</mo><msub><mi>t</mi><mi>X</mi></msub><mo>=</mo><mo>[</mo><mtable><mtr><mtd><msub><mi>R</mi><mi>X</mi></msub><msub><mi>t</mi><mrow><msub><mi>B</mi><mn>1</mn></msub></mrow></msub><mo>−</mo><msub><mi>t</mi><mrow><msub><mi>A</mi><mn>1</mn></msub></mrow></msub></mtd></mtr><mtr><mtd><msub><mi>R</mi><mi>X</mi></msub><msub><mi>t</mi><mrow><msub><mi>B</mi><mn>2</mn></msub></mrow></msub><mo>−</mo><msub><mi>t</mi><mrow><msub><mi>A</mi><mn>2</mn></msub></mrow></msub></mtd></mtr><mtr><mtd><mo>⋮</mo></mtd></mtr></mtable><mo>]</mo></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mi>E</mi><mi>i</mi></msub><mo>=</mo><msubsup><mi>Y</mi><mrow><mrow><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi></mrow></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msubsup><msub><mi>G</mi><mi>i</mi></msub><mover accent=\"true\"><mi>X</mi><mo>^</mo></mover><msub><mi>C</mi><mi>i</mi></msub><mo>,</mo><mspace width=\"1em\" /><msub><mi>e</mi><mi>t</mi></msub><mo>=</mo><mo fence=\"false\" stretchy=\"false\">‖</mo><mi>t</mi><mo stretchy=\"false\">(</mo><msub><mi>E</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo fence=\"false\" stretchy=\"false\">‖</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>e</mi><mi>R</mi></msub><mo>=</mo><mi>arccos</mi><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><mo>clip</mo><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><mfrac><mrow><mo>tr</mo><mi>R</mi><mo stretchy=\"false\">(</mo><msub><mi>E</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>−</mo><mn>1</mn></mrow><mrow><mn>2</mn></mrow></mfrac><mo>,</mo><mo>−</mo><mn>1</mn><mo>,</mo><mn>1</mn><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow></mtd></mtr></mtable></mrow></math>",
            "mathmlSource": "\\begin{gathered}\\begin{bmatrix}R_{A_1}-I\\\\R_{A_2}-I\\\\\\vdots\\end{bmatrix}t_X=\\begin{bmatrix}R_Xt_{B_1}-t_{A_1}\\\\R_Xt_{B_2}-t_{A_2}\\\\\\vdots\\end{bmatrix}\\\\ E_i=Y_{\\mathrm{ref}}^{-1}G_i\\hat XC_i,\\quad e_t=\\|t(E_i)\\|,\\quad e_R=\\arccos\\!\\left(\\operatorname{clip}\\!\\left(\\frac{\\operatorname{tr}R(E_i)-1}{2},-1,1\\right)\\right)\\end{gathered}"
          },
          "worked": {
            "title": "合成数据用来检查什么",
            "text": "现有示例设置 t_X=[0.04,−0.02,0.1] m，以 18 帧求解、6 帧留出验证，恢复的位置一致、闭环误差约 6e−16 m；这核对的是方向与算法链，实拍误差另由测量噪声决定。"
          },
          "plain": [
            "让夹爪绕不同方向转动，安装在一旁的相机就会产生对应的位置变化。这些变化揭示相机离夹爪原点的偏移；组合不平行转轴的观测，能从多个方向共同确定安装关系。",
            "求解后，把留出的机器人与相机观测接入同一条坐标链，检查标定板在基座中的位置与朝向是否一致。分别观察平移误差和旋转误差，就能检查这个固定安装关系对新姿态的解释情况。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "C：标定板 → 相机",
          "text": "由内参与角点通过 PnP 得到"
        },
        {
          "label": "X：相机 → 夹爪",
          "text": "手眼标定求出的固定安装关系"
        },
        {
          "label": "G：夹爪 → 基座",
          "text": "由机器人关节状态通过 FK 得到"
        },
        {
          "label": "Y = GXC",
          "text": "各个观察姿态应得到相同的标定板位姿"
        }
      ],
      "connections": [
        "camera-calibration",
        "coordinate-transforms"
      ],
      "sources": [
        {
          "title": "OpenCV · calibrateHandEye",
          "url": "https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html",
          "focus": "眼在手上配置、AX=XB 推导、输入输出方向与非平行旋转轴条件。"
        },
        {
          "title": "Modern Robotics · 3.3.1",
          "url": "https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/",
          "focus": "用于推导闭合坐标链的变换组合与求逆规则。"
        },
        {
          "title": "Tsai & Lenz · 1989 原论文",
          "url": "https://kmlee.gatech.edu/me6406/handeye.pdf",
          "focus": "§II 观测量、坐标链与两阶段算法；§III–IV 误差传播与采集几何实验"
        },
        {
          "title": "IBM Research · 原论文记录",
          "url": "https://research.ibm.com/publications/a-new-technique-for-fully-autonomous-and-efficient-3d-robotics-handeye-calibration",
          "focus": "论文作者、出处与研究问题"
        }
      ],
      "examplePurpose": "现有代码从已知安装变换生成多姿态观测，再反求并留出验证，展示 AX=XB 为什么能恢复固定的手眼关系。",
      "flow": {
        "title": "成对位姿怎样恢复并验证相机安装关系",
        "steps": [
          {
            "label": "采集成对位姿",
            "input": "同步的机器人状态、棋盘图像与已知相机内参",
            "operation": "固定棋盘，让夹爪从不同方向观察它，并成对保存同一时刻的机器人位姿与视觉位姿。统一长度单位和夹爪参考系，使整批数据描述同一套安装关系。",
            "output": "G_i：夹爪→基座；C_i：棋盘→相机，均为 4×4"
          },
          {
            "label": "构造相对运动",
            "input": "不同帧的成对 G_i、C_i",
            "operation": "比较两个时刻的坐标链，消去固定棋盘相对基座的位置，得到对应的机器人与相机相对运动。两侧使用配对的时刻和方向，让同一次运动产生一组约束。",
            "output": "A=G_i⁻¹G_j；B=C_iC_j⁻¹ → AX=XB"
          },
          {
            "label": "求解安装变换",
            "input": "多组配对的相对运动 A、B",
            "operation": "利用多组运动共同求出相机到夹爪的固定旋转和平移。不同转轴提供互补的方向信息，使同一个安装变换能够同时解释整批机器人运动与相机观测。",
            "output": "X：相机→夹爪，4×4 → 独立姿态验证"
          },
          {
            "label": "留出姿态验证",
            "input": "X 与未参与求解的 G_i、C_i",
            "operation": "将留出的观测按 G_i X C_i 组合，得到每次观测中的棋盘基座位姿。以统一参考位姿比较平移长度和旋转角，检查不同姿态是否仍指向同一块固定棋盘。",
            "output": "基座中棋盘的一致性误差 → 确认固定安装关系"
          }
        ],
        "caption": "相机固定在夹爪、棋盘固定在环境；相对运动用于说明求解原理，OpenCV 接收每帧 G_i 与 C_i。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "robot-handeye-setup",
          "file": "robot-handeye-setup.svg",
          "guideId": "hand-eye-calibration",
          "sectionIndex": 0,
          "title": "相机、夹爪和固定标定板的关系",
          "caption": "先找到橙色固定安装 X，再沿标定板→相机→夹爪→基座理解每次观测。",
          "alt": "机械臂夹爪上安装相机，相机射线指向固定棋盘，图中标出手眼安装关系和两侧已知变换。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-handeye-setup.svg"
        },
        {
          "id": "robot-handeye-loop",
          "file": "robot-handeye-loop.svg",
          "guideId": "hand-eye-calibration",
          "sectionIndex": 1,
          "title": "手眼标定的两条等价坐标路径",
          "caption": "从右上相机 cⱼ 出发：先 X 后 A，与先 B 后 X，都会把点变到左下夹爪 gᵢ。",
          "alt": "两个姿态中的相机与夹爪坐标架由同一安装变换连接，相机和夹爪相对变换形成 AX 等于 XB 的闭合关系。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/robot-handeye-loop.svg"
        }
      ],
      "readings": {
        "title": "从坐标闭环，读到 Tsai–Lenz 求解",
        "intro": "先写清矩阵方向，再由相对运动求出相机与机器人末端的安装关系。",
        "overview": {
          "columns": [
            "论文",
            "要解决的问题",
            "方法变化"
          ],
          "rows": [
            [
              "Tsai–Lenz 手眼标定",
              "怎样把相机测量转换到机器人末端与基座？",
              "从固定标定板的闭环消去世界位姿，分两阶段求相机与末端的刚性关系。"
            ]
          ]
        },
        "lessons": [
          {
            "id": "tsai-lenz",
            "title": "Tsai–Lenz：把相机坐标接到机器人手上",
            "kicker": "1989 · 手眼标定 · 先固定坐标方向，再求 AX=XB",
            "summary": "相机固定在末端，标定板固定在工作台。机器人移动时，两条坐标路径仍应得到同一个板位置，由此消去板的未知世界位姿。",
            "sections": [
              {
                "title": "测得两条链，求一个固定安装关系",
                "paragraphs": [
                  "令 Gᵢ 表示第 i 次拍照时“末端坐标→基座坐标”的变换，来自机器人正运动学；Cᵢ 表示“标定板坐标→相机坐标”的变换，来自相机外参估计。待求 X 表示“相机坐标→末端坐标”，也就是刚性安装关系。",
                  "三者相乘 GᵢXCᵢ，把板上的点一路变到基座。标定板固定，因此这个乘积在所有拍摄位置都相同。这里测量的是 Gᵢ、Cᵢ，未知的是 X 和板在基座中的固定位置。"
                ]
              },
              {
                "title": "两次拍照怎样得到 AX=XB",
                "paragraphs": [
                  "对位置 i、j，有 GᵢXCᵢ=GⱼXCⱼ。左乘 Gⱼ⁻¹、右乘 Cᵢ⁻¹，就得到 AX=XB，其中 A=Gⱼ⁻¹Gᵢ，B=CⱼCᵢ⁻¹。左侧先把相机装到末端，再按机器人相对运动转换；右侧先做相机相对运动，再装到末端。",
                  "这个推导同时固定了矩阵的方向与乘法顺序。板在基座中的位姿被消掉，所以求解只需要机器人和相机各自观测到的相对运动。"
                ]
              },
              {
                "title": "先对齐旋转轴，再解安装平移",
                "paragraphs": [
                  "展开旋转部分得到 RₐRₓ=RₓRᵦ。相同物理转动的转轴，在末端和相机坐标中方向不同；Rₓ 正是把这些轴对齐的旋转。Tsai–Lenz 用带旋转角尺度的轴向量，构造线性最小二乘问题，再恢复合法的 Rₓ。",
                  "得到 Rₓ 后，平移满足 (Rₐ−I)tₓ=Rₓtᵦ−tₐ。每组运动提供几行方程，多组堆叠就能解安装平移 tₓ。这也说明旋转估计的误差会继续影响平移结果。"
                ]
              },
              {
                "title": "采集姿态是在增加可观测方向",
                "paragraphs": [
                  "至少 3 个拍摄姿态可以构成两组相对运动；转轴方向需要提供不同的几何约束。只绕同一轴转动时，沿该轴的安装平移不会改变旋转结果，因为 (Rₐ−I) 在轴方向上为零。",
                  "论文因此分析转角大小和轴之间的夹角：更多方向、足够的旋转幅度，使安装关系更容易与测量噪声区分。每张图与机器人位姿对应的是同一个停稳时刻，才能组成同一条变换链。"
                ]
              },
              {
                "title": "实验真正比较的是采集几何",
                "paragraphs": [
                  "论文逐项改变转角、轴夹角、相机到板的距离和采样位置数，检验旋转与平移误差。图 8–10 表明，较大的转角和更分散的转轴能降低噪声放大；图 12–13 展示增加测量位置后的误差下降。",
                  "实际检查 X 时，可把每次得到的 GᵢXCᵢ 画到同一基座坐标系：这些板位姿应聚在一起。再用未参与求解的姿态检查同一闭环，就能看到安装关系能否解释新的观测。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "机器人测量",
                  "Gᵢ：末端→基座，由关节读数和正运动学得到"
                ],
                [
                  "视觉测量",
                  "Cᵢ：标定板→相机，由已标定相机的外参估计得到"
                ],
                [
                  "待求安装关系",
                  "X：相机→末端；对全部拍照姿态固定"
                ],
                [
                  "相对运动",
                  "A=Gⱼ⁻¹Gᵢ，B=CⱼCᵢ⁻¹；满足 AX=XB"
                ],
                [
                  "求解与检查",
                  "先旋转再平移；所有 GᵢXCᵢ 应解释同一个固定板位姿"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "同步观测",
                "input": "停稳后的机器人位姿 + 标定板图像",
                "output": "成对 Gᵢ、Cᵢ"
              },
              {
                "label": "相对运动",
                "input": "两个拍照位置 i、j",
                "output": "A=Gⱼ⁻¹Gᵢ，B=CⱼCᵢ⁻¹"
              },
              {
                "label": "两阶段求解",
                "input": "多组 AX=XB",
                "output": "安装旋转 Rₓ 与平移 tₓ"
              },
              {
                "label": "闭环检查",
                "input": "新姿态的 GᵢXCᵢ",
                "output": "固定板位姿的一致性"
              }
            ],
            "takeaway": "先写清每个矩阵把点从哪里变到哪里；再用固定标定板构成闭环，求出能同时解释多组运动的安装关系。",
            "sources": [
              {
                "title": "Tsai & Lenz · 1989 原论文",
                "url": "https://kmlee.gatech.edu/me6406/handeye.pdf",
                "focus": "§II 观测量、坐标链与两阶段算法；§III–IV 误差传播与采集几何实验"
              },
              {
                "title": "IBM Research · 原论文记录",
                "url": "https://research.ibm.com/publications/a-new-technique-for-fully-autonomous-and-efficient-3d-robotics-handeye-calibration",
                "focus": "论文作者、出处与研究问题"
              }
            ]
          }
        ]
      }
    }
  },
  {
    "id": "llm-token-attention",
    "category": "llm",
    "track": "foundation",
    "title": "从 Token 到 Attention：把一次预测算出来",
    "subtitle": "分词、嵌入、因果掩码与下一词损失",
    "lead": "先沿着一段文本在模型内的路径走一遍：字符串变成编号，编号取出向量，向量交换信息，最后得到下一个 token 的概率。把每个张量的形状写清楚，Transformer 就可以拆成几步可检查的计算。",
    "level": "基础实作",
    "prerequisites": "Python、矩阵乘法、概率与梯度的基本概念",
    "objectives": [
      "1. Token 是编号，Embedding 是可训练的表",
      "2. Q、K、V 怎样交换信息",
      "3. 运行一个三 token 的因果注意力",
      "4. 下一词预测为什么能并行训练",
      "5. 怎样继续读源码"
    ],
    "sections": [
      {
        "title": "1. Token 是编号，Embedding 是可训练的表",
        "paragraphs": [
          "分词器先把字符串切成 token，再映射成整数。例如教学用词表把“机械臂 抓取 杯子”记作 [0,1,2]；真实 BPE 会从字节或字符开始，反复合并常见相邻单元，同一中文词未必只对应一个 token。分词规则在训练分词器时确定，模型训练时继续学习的是向量参数。",
          "设词表大小 V=10000、向量维数 d=256，嵌入矩阵 E 的形状就是 10000×256。输入 3 个编号后得到 X=E[ids]，形状 3×256。编号之间的差值没有语义距离意义；语义由训练出来的向量关系表达。",
          "仅有词向量还缺少位置关系。“机械臂推动杯子”和“杯子推动机械臂”需要不同解释。位置编码或 RoPE 把顺序信息引入注意力计算。下面的数值例子先固定三个向量，单独观察注意力本身。"
        ]
      },
      {
        "title": "2. Q、K、V 怎样交换信息",
        "paragraphs": [
          "从同一组输入分别投影得到 Q、K、V。把 Q 理解为当前位置要寻找什么，K 是各位置可供匹配的索引，V 是匹配后搬运的内容。一个 query 和所有 key 做点积，除以 √d_k，再经 softmax 得到权重；加权求和 V 得到该位置的新表示。",
          "长度 T=3、单头维度 d_k=2 时，QKᵀ 是 3×3：第 i 行决定第 i 个位置怎样读取其他位置。自回归训练在上三角加负无穷，使位置 i 只能读取位置 0 到 i。每行权重相加为 1；第一行只能读取自己。",
          "多头注意力用多组投影提取不同关系，拼接后再投影。完整 Transformer 还包含归一化、残差与前馈网络；本例只展开负责 token 间信息交换的一个注意力头。"
        ],
        "formula": "A = softmax((QKᵀ)/√d_k + M)\nH = AV\nM[i,j] = −∞（j > i），否则为 0"
      },
      {
        "title": "3. 运行一个三 token 的因果注意力",
        "paragraphs": [
          "使用 Python 3 与 NumPy，把下面代码保存为 attention_demo.py 后运行。先看权重矩阵的右上角是否全是 0，再看 row sums。末尾把第三个向量改得很大，前两个输出仍应保持不变，这直接验证了因果方向。"
        ],
        "code": "import numpy as np\nnp.set_printoptions(precision=3, suppress=True)\ndef softmax(x):\n    e = np.exp(x - x.max(axis=-1, keepdims=True))\n    return e / e.sum(axis=-1, keepdims=True)\ndef attention(x):\n    # 为看清运算，令 Q、K、V 投影均为单位矩阵\n    scores = x @ x.T / np.sqrt(x.shape[-1])\n    future = np.triu(np.ones(scores.shape, dtype=bool), k=1)\n    weights = softmax(np.where(future, -np.inf, scores))\n    return weights, weights @ x\nx = np.array([[1., 0.], [0., 1.], [1., 1.]])\na, h = attention(x)\nprint(\"attention:\\n\", a)\nprint(\"row sums:\", a.sum(axis=1))\n# 每个位置预测下一 token，3 个候选 token\nunembed = np.array([[1., 0., -1.], [0., 1., -1.]])\np = softmax(h @ unembed)\ntarget = np.array([1, 2, 0])\nloss = -np.log(p[np.arange(3), target]).mean()\nprint(\"next-token loss:\", round(float(loss), 6))\nx_changed = x.copy(); x_changed[2] = [100., -100.]\nprint(\"past unchanged:\", np.allclose(attention(x_changed)[1][:2], h[:2]))\n",
        "codeLanguage": "python",
        "expected": "attention:\n [[1.    0.    0.   ]\n [0.33  0.67  0.   ]\n [0.248 0.248 0.503]]\nrow sums: [1. 1. 1.]\nnext-token loss: 1.487892\npast unchanged: True"
      },
      {
        "title": "4. 下一词预测为什么能并行训练",
        "paragraphs": [
          "输出向量乘上词表投影矩阵得到 logits，每个位置都有一个长度为 V 的向量。softmax 把它变成概率分布。输入 [A,B,C] 的监督目标是 [B,C,D]：在读到 A 时预测 B，读到 A,B 时预测 C。目标整体左移一位，因果掩码阻止提前看到答案。",
          "训练时整段真实文本已经在内存里，因此可以同时计算所有位置的损失；生成时未来 token 尚未产生，只能一次追加一个，再算下一步。两者共享同一个条件概率定义。代码中的参数未经训练，loss 的数值只用于核对计算。",
          "交叉熵会压低真实目标的负对数概率。若三个目标概率依次是 0.8、0.5、0.2，平均损失约为 0.842；只盯住最高概率的 token 会丢掉模型对正确答案的置信程度。比较实验时同时记录验证集 token 损失和具体生成样例。"
        ],
        "formula": "L = −(1/T) Σ_t log p(x[t+1] | x[0:t])"
      },
      {
        "title": "5. 怎样继续读源码",
        "paragraphs": [
          "对照 CS336 的 tokenizer、Transformer 和 language-model loss 作业，先完成一个组件再查看它的输入输出。读论文的 Attention 公式时，把每个符号替换成上面例子的形状；读训练循环时寻找 shifted labels、mask 和 loss reduction。",
          "下一步可以把 x 改成 E[ids]，加入随机初始化的可训练 W_Q、W_K、W_V，并用 PyTorch 自动求导。用几十条短字符串反复训练，观察训练损失下降后是否能续写；随后把一部分字符串留作验证，观察记忆与泛化的区别。"
        ]
      }
    ],
    "exercise": {
      "question": "如果把因果掩码移除，为什么训练损失可能更好，生成却变差？",
      "answer": "位置 t 可以从后面直接读取目标 x[t+1]，训练发生了答案泄漏。生成时那些未来位置不存在，模型不能继续使用同一捷径。可删除 np.where 的掩码运行，第三个向量的变化就会影响前两个输出。"
    },
    "sources": [
      {
        "title": "Stanford CS336 · 2026",
        "url": "https://cs336.stanford.edu/"
      },
      {
        "title": "BPE 的官方实现讲解",
        "url": "https://huggingface.co/learn/llm-course/chapter6/5"
      },
      {
        "title": "Attention Is All You Need",
        "url": "https://arxiv.org/abs/1706.03762"
      }
    ],
    "resourceIds": [
      "cs336",
      "cs224n",
      "annotated-transformer"
    ],
    "taskTitle": "改掉未来 Token，过去的 Attention 会变吗？",
    "quickSteps": [
      {
        "title": "运行三 Token 例子",
        "text": "用 Python 3 + NumPy 运行代码，先看 attention 的右上角和 row sums。"
      },
      {
        "title": "检查因果性",
        "text": "代码把第三个输入改成 [100, −100]。查看 past unchanged 是否为 True。"
      },
      {
        "title": "做一个对照",
        "text": "移除 np.where 的因果掩码再运行；前两个输出现在也会被未来输入影响。"
      }
    ],
    "quickResult": "掩码上三角为 0，每行和为 1；past unchanged 应为 True。next-token loss 是完整计算得到的训练目标值。",
    "knowledge": {
      "id": "llm-token-attention",
      "category": "llm",
      "direction": "language",
      "title": "语言表征与因果注意力",
      "summary": "语言模型把文本变成向量，通过注意力汇集上下文，再计算下一个词元的概率；分词、表征与预测承担不同工作。",
      "essentials": [
        {
          "title": "模型怎样把一句话变成可计算的数据？",
          "text": "注意力先把每个位置变成查询、键和值，再计算位置之间的匹配。",
          "paragraphs": [
            "长度为 T 的序列查嵌入表后得到 T×d 的矩阵 X。三个投影矩阵分别把每行变成查询、键和值，其中查询与键的维度必须相同，才能逐项相乘求和。QKᵀ 的行对应发起读取的位置，列对应被读取的位置，因此它的形状是 T×T，而不是模型使用的词表大小。",
            "点积会累加多个维度的贡献。若查询与键各分量近似独立、均值为零且方差为一，点积方差随维数增长，数值容易把归一化后的权重推向极端。除以维数的平方根能使这一假设下的方差保持稳定。这是缩放的统计动机，并非保证真实训练分量始终满足独立条件。"
          ],
          "equation": {
            "latex": "Q=XW_Q,\\quad K=XW_K,\\quad V=XW_V,\\qquad S=\\frac{QK^\\top}{\\sqrt{d_k}}",
            "plain": "Q=XW_Q，K=XW_K，V=XW_V；S=QKᵀ/√d_k",
            "terms": [
              {
                "symbol": "X",
                "meaning": "T×d 输入表示"
              },
              {
                "symbol": "d_k",
                "meaning": "每个查询和键的维度"
              },
              {
                "symbol": "S",
                "meaning": "T×T 匹配分数矩阵"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Q=XW_Q，K=XW_K，V=XW_V；S=QKᵀ/√d_k\"><mrow><mi>Q</mi><mo>=</mo><mi>X</mi><msub><mi>W</mi><mi>Q</mi></msub><mo>,</mo><mspace width=\"1em\" /><mi>K</mi><mo>=</mo><mi>X</mi><msub><mi>W</mi><mi>K</mi></msub><mo>,</mo><mspace width=\"1em\" /><mi>V</mi><mo>=</mo><mi>X</mi><msub><mi>W</mi><mi>V</mi></msub><mo>,</mo><mspace width=\"2em\" /><mi>S</mi><mo>=</mo><mfrac><mrow><mi>Q</mi><msup><mi>K</mi><mo>⊤</mo></msup></mrow><mrow><msqrt><mrow><msub><mi>d</mi><mi>k</mi></msub></mrow></msqrt></mrow></mfrac></mrow></math>",
            "mathmlSource": "Q=XW_Q,\\quad K=XW_K,\\quad V=XW_V,\\qquad S=\\frac{QK^\\top}{\\sqrt{d_k}}"
          },
          "worked": {
            "title": "维度检查",
            "text": "T=3、d=4、d_k=2 时，W_Q 为 4×2，Q 为 3×2，QKᵀ 为 3×3；缩放因子为 √2。"
          },
          "plain": [
            "模型先把文字切成词元，也就是词表中的基本单位，再将每个编号查成一行数字。多行数字组成输入矩阵，位置编码补充先后顺序，让模型能够区分词语在句子中的位置。",
            "注意力再从输入算出三组向量：查询表达当前要找的信息，键负责匹配，值保存要读取的内容。查询与所有键逐个比较，就能得到当前位置对其他位置的匹配分数。"
          ]
        },
        {
          "title": "当前位置怎样选择并读取过去的信息？",
          "text": "每一行权重决定当前位置从哪些历史位置读取多少信息。",
          "paragraphs": [
            "给匹配分数逐行应用 softmax，得到非负且行和为一的权重，再与值矩阵相乘。查询和键决定读取比例，值决定真正汇入输出的内容。若值的维度为 d_v，结果形状就是 T×d_v。多头注意力使用多套投影并行计算，拼接后再映射回原本使用的模型维度。",
            "自回归模型在未来位置加负无穷，指数归一化后这些位置的权重正好为零。于是改变未来输入不能影响过去输出，整段训练仍符合逐步生成时的信息条件。位置编码负责提供顺序线索，因果掩码负责限制可见范围，二者功能不同。填充位置还需要单独在可见性或损失中处理。"
          ],
          "equation": {
            "latex": "H=\\operatorname{softmax}(S+M)V,\\qquad M_{ij}=\\begin{cases}0&j\\le i\\\\-\\infty&j>i\\end{cases}",
            "plain": "H=softmax(S+M)V；M[i,j]=0（j≤i），否则 −∞",
            "terms": [
              {
                "symbol": "M",
                "meaning": "因果掩码"
              },
              {
                "symbol": "H",
                "meaning": "每个位置汇集上下文后的表示"
              },
              {
                "symbol": "softmax",
                "meaning": "沿键位置逐行归一化"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"H=softmax(S+M)V；M[i,j]=0（j≤i），否则 −∞\"><mrow><mi>H</mi><mo>=</mo><mo>softmax</mo><mo stretchy=\"false\">(</mo><mi>S</mi><mo>+</mo><mi>M</mi><mo stretchy=\"false\">)</mo><mi>V</mi><mo>,</mo><mspace width=\"2em\" /><msub><mi>M</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">{</mo><mtable><mtr><mtd columnalign=\"left\"><mn>0</mn></mtd><mtd columnalign=\"left\"><mi>j</mi><mo>≤</mo><mi>i</mi></mtd></mtr><mtr><mtd columnalign=\"left\"><mo>−</mo><mo>∞</mo></mtd><mtd columnalign=\"left\"><mi>j</mi><mo>&gt;</mo><mi>i</mi></mtd></mtr></mtable></mrow></mrow></math>",
            "mathmlSource": "H=\\operatorname{softmax}(S+M)V,\\qquad M_{ij}=\\begin{cases}0&j\\le i\\\\-\\infty&j>i\\end{cases}"
          },
          "plain": [
            "匹配分数经过归一化变成权重，每个位置的一组权重相加为一。模型按这些权重对值向量求和，得到包含上下文的新表示；权重越大，对应位置对结果的贡献越多。",
            "因果掩码把未来位置的权重设为零，因此当前位置只读取自己与过去。这样，训练时整句一起计算，每个位置仍遵守实际生成时的信息顺序，前后两个阶段能够使用同一套模型。"
          ]
        },
        {
          "title": "读完上下文后怎样预测下一个词元？",
          "text": "位置 t 的输出监督目标是尚未读到的第 t+1 个词元。",
          "paragraphs": [
            "上下文表示经词表投影得到 logits，再归一化成下一个词元的概率。输入 A、B、C 时，目标可以是 B、C、D：第一位置只能根据 A 预测 B。训练时真实序列全部已知，因此所有位置能一起求损失；生成时新词元尚不存在，必须把刚生成的结果接回输入继续计算。",
            "交叉熵取真实目标概率的负对数，预测越自信且越正确，损失越小。批次里有填充或只监督回答部分时，应先筛选有效目标，再按有效数量平均。输入的可见掩码和目标的损失掩码不能互换：一个词元可以作为上下文被读取，同时不要求模型学习在该位置预测用户的话。"
          ],
          "equation": {
            "latex": "\\mathcal L=-\\frac{1}{\\sum_t m_t}\\sum_t m_t\\log p_\\theta(x_{t+1}\\mid x_{\\le t})",
            "plain": "L=−Σ_t m_t log pθ(x[t+1] | x[≤t]) / Σ_t m_t",
            "terms": [
              {
                "symbol": "m_t",
                "meaning": "该预测目标是否计入损失，取 0 或 1"
              },
              {
                "symbol": "p_θ",
                "meaning": "词表上的条件概率"
              },
              {
                "symbol": "x_{≤t}",
                "meaning": "当前位置及其之前的词元"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L=−Σ_t m_t log pθ(x[t+1] | x[≤t]) / Σ_t m_t\"><mrow><mi mathvariant=\"script\">L</mi><mo>=</mo><mo>−</mo><mfrac><mrow><mn>1</mn></mrow><mrow><msub><mo>∑</mo><mi>t</mi></msub><msub><mi>m</mi><mi>t</mi></msub></mrow></mfrac><munder><mo>∑</mo><mi>t</mi></munder><msub><mi>m</mi><mi>t</mi></msub><mi>log</mi><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>x</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>∣</mo><msub><mi>x</mi><mrow><mo>≤</mo><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "\\mathcal L=-\\frac{1}{\\sum_t m_t}\\sum_t m_t\\log p_\\theta(x_{t+1}\\mid x_{\\le t})"
          },
          "plain": [
            "模型把当前表示转换成词表中各词元的分数，再变成概率。读到“机械臂抓取”时，它会根据已有内容给后续词元分配概率，生成过程从这个分布中选出下一个词元。",
            "训练时，文本里真实的下一个词元就是目标。模型给真实目标的概率越低，误差就越大，参数更新便推动这个概率上升；生成时则把新词元接回输入，继续执行下一轮预测。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "词元 → 向量",
          "text": "嵌入表给出初始表示，位置编码提供顺序"
        },
        {
          "label": "查询 × 键 → 权重",
          "text": "匹配分数经掩码与归一化"
        },
        {
          "label": "权重 × 值 → 预测",
          "text": "汇集上下文后输出词表概率"
        }
      ],
      "connections": [
        "llm-pretraining-data",
        "multimodal-alignment"
      ],
      "sources": [
        {
          "title": "Attention Is All You Need",
          "url": "https://arxiv.org/abs/1706.03762",
          "focus": "第 3.2 节：缩放点积、多头注意力；第 3.4–3.5 节：嵌入与位置编码"
        },
        {
          "title": "Hugging Face · BPE",
          "url": "https://huggingface.co/learn/llm-course/chapter6/5",
          "focus": "Training algorithm 段落：词元合并与词表构建"
        }
      ],
      "examplePurpose": "注意力矩阵与未来输入扰动展示：因果掩码怎样阻止未来信息改变过去表示。",
      "flow": {
        "title": "单头因果注意力：输入表示怎样变成上下文表示",
        "steps": [
          {
            "label": "查询键值投影",
            "input": "已包含位置信息的输入 X：T×d 矩阵",
            "operation": "用三组可训练矩阵分别转换每一行输入，得到查询、键和值。查询和键使用相同维度，便于逐项比较；值保留后面需要汇集的内容，三组结果进入不同运算位置。",
            "output": "Q、K：T×d_k；V：T×d_v，送入匹配与汇集"
          },
          {
            "label": "匹配分数计算",
            "input": "查询 Q：T×d_k；键 K：T×d_k",
            "operation": "让每个查询与所有键做点积，形成位置之间的匹配分数，再除以键维度的平方根。这个缩放控制维度增加带来的分数幅度，帮助后续归一化保持合适的区分程度。",
            "output": "分数矩阵 S：T×T，每行对应一个查询位置"
          },
          {
            "label": "历史权重分配",
            "input": "分数 S：T×T；因果掩码：T×T",
            "operation": "先屏蔽每个位置右侧的未来词元，再把同一行剩余分数归一化成非负权重。每行权重和为一，未来位置权重为零，因此模型可以明确控制当前表示读取哪些历史内容。",
            "output": "权重 A：T×T，送入值向量的加权求和"
          },
          {
            "label": "历史内容汇集",
            "input": "权重 A：T×T；值 V：T×d_v",
            "operation": "按每一行权重对全部值向量求和，形成对应位置的新表示。相关历史的内容由此汇入当前位置，所有位置一起得到输出，随后交给模型后续层继续处理和预测。",
            "output": "上下文表示 H：T×d_v，送入后续网络层"
          }
        ],
        "caption": "这里展示一个注意力头；输入已带位置信息，因果掩码规定每个位置的读取范围。"
      },
      "figures": [
        {
          "id": "transformer",
          "file": "transformer.png",
          "sourceUrl": "https://arxiv.org/pdf/1706.03762v7",
          "paperTitle": "Attention Is All You Need",
          "authors": "Ashish Vaswani 等",
          "year": 2017,
          "figure": "Figure 2",
          "page": 4,
          "alt": "注意力原图：左侧 Q 与 K 相乘、缩放、掩码、Softmax 后对 V 加权；右侧并行计算多个注意力头，将结果拼接并线性投影。",
          "reading": [
            "沿左图从下往上：Q 和 K 先计算匹配分数；Scale 缩放分数，Mask 控制哪些位置能被读取。",
            "Softmax 把分数变成权重，再与 V 相乘：每个位置获得一份按相关性汇总的信息。",
            "看右图：多个头各自计算一次注意力，再把结果拼接并投影回模型需要的维度。"
          ],
          "guideIds": [
            "llm-token-attention"
          ],
          "width": 1801,
          "height": 965,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/transformer.png"
        },
        {
          "id": "transformer-architecture",
          "file": "transformer-architecture.png",
          "sourceUrl": "https://arxiv.org/pdf/1706.03762v7",
          "paperTitle": "Attention Is All You Need",
          "authors": "Ashish Vaswani 等",
          "year": 2017,
          "figure": "Figure 1",
          "page": 3,
          "alt": "Transformer 原论文编码器—解码器结构：左侧编码输入序列，右侧以带掩码的自注意力处理已生成 token，并通过交叉注意力读取编码器输出，最终预测下一个 token。",
          "reading": [
            "先沿左侧从下往上：输入 token 转成向量并加入位置信息，经自注意力与前馈网络得到输入序列的表示。",
            "再看右侧：已生成的 token 经过带掩码的自注意力；中间的交叉注意力读取左侧编码器输出，把输入与输出联系起来。",
            "最上面的 Linear 和 Softmax 给出下一个 token 的概率。N× 表示模块重复堆叠，弯曲旁路对应残差连接。"
          ],
          "guideIds": [
            "llm-token-attention"
          ],
          "context": "2017 年用于机器翻译的编码器—解码器 Transformer，用于辨认自注意力、交叉注意力与残差连接。",
          "width": 1801,
          "height": 2629,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/transformer-architecture.png"
        }
      ],
      "diagrams": [
        {
          "id": "llm-token-attention-qkv",
          "file": "llm-token-attention-qkv.svg",
          "guideId": "llm-token-attention",
          "sectionIndex": 0,
          "title": "同一组词元怎样变成查询、键和值",
          "caption": "词元先查表形成矩阵，三个投影分别产生匹配条件与待读取内容。",
          "alt": "四个词元查表为四行输入向量，再投影为查询 Q、键 K 和值 V。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-token-attention-qkv.svg"
        },
        {
          "id": "llm-token-attention-causal-weights",
          "file": "llm-token-attention-causal-weights.svg",
          "guideId": "llm-token-attention",
          "sectionIndex": 1,
          "title": "因果掩码限定范围，权重决定读取多少",
          "caption": "每行只分配历史权重；第四行按权重汇总四个值，得到 1.7。",
          "alt": "四乘四下三角因果注意力权重矩阵及第四行的加权求和示例。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-token-attention-causal-weights.svg"
        }
      ]
    }
  },
  {
    "id": "llm-pretraining-data",
    "category": "llm",
    "title": "预训练数据与规模规律",
    "subtitle": "预训练用大量文本学习条件概率；数据质量、数据配比与模型规模共同决定计算预算最终转化成怎样的能力。",
    "lead": "预训练用大量文本学习条件概率；数据质量、数据配比与模型规模共同决定计算预算最终转化成怎样的能力。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "FineWeb",
        "url": "https://arxiv.org/html/2406.17557v1",
        "focus": "第 3.2–3.4 节：正文提取、基础过滤与去重；图 10：处理步骤的影响"
      },
      {
        "title": "Chinchilla",
        "url": "https://arxiv.org/html/2203.15556v1",
        "focus": "第 3 节：参数量与训练词元的计算预算分配，尤其 IsoFLOP profiles"
      }
    ],
    "resourceIds": [
      "cs224n",
      "cs336"
    ],
    "knowledge": {
      "id": "llm-pretraining-data",
      "category": "llm",
      "direction": "language",
      "title": "预训练数据与规模规律",
      "summary": "预训练用大量文本学习条件概率；数据质量、数据配比与模型规模共同决定计算预算最终转化成怎样的能力。",
      "essentials": [
        {
          "title": "模型为什么能够从普通文本中学习？",
          "text": "下一词监督让数据来源和采样配比直接进入模型优化目标。",
          "paragraphs": [
            "预训练把文本自身提供的后续词元作为标签。模型为了降低平均损失，需要利用语法、语义、事实和程序结构等可预测线索。它并没有为每类能力单独分配一个训练按钮，而是在同一个预测目标下学习能够反复减少误差的模式，所以训练分布会深刻影响能力分布。",
            "若训练批次从多个来源按比例抽样，总体损失就是各来源期望损失的加权平均。增加代码比例，会让代码预测错误在总目标中占更大权重，同时挤占其他来源的预算。比较数据配比时应固定训练词元数量和模型设置，否则更好的结果可能只是来自更多训练，而非配比本身。"
          ],
          "equation": {
            "latex": "\\mathcal L(\\theta)=\\sum_{j=1}^{J}w_j\\,\\mathbb E_{x\\sim D_j}[-\\log p_\\theta(x)],\\qquad\\sum_j w_j=1",
            "plain": "L(θ)=Σ_j w_j E[x∼D_j][−log pθ(x)]；Σ_j w_j=1",
            "terms": [
              {
                "symbol": "D_j",
                "meaning": "第 j 个来源的数据分布"
              },
              {
                "symbol": "w_j",
                "meaning": "该来源的抽样权重"
              },
              {
                "symbol": "log p_θ(x)",
                "meaning": "序列各有效词元条件对数概率的和"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L(θ)=Σ_j w_j E[x∼D_j][−log pθ(x)]；Σ_j w_j=1\"><mrow><mi mathvariant=\"script\">L</mi><mo stretchy=\"false\">(</mo><mi>θ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>J</mi></mrow></munderover><msub><mi>w</mi><mi>j</mi></msub><mspace width=\"0.167em\" /><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mi>x</mi><mi>~</mi><msub><mi>D</mi><mi>j</mi></msub></mrow></msub><mo stretchy=\"false\">[</mo><mo>−</mo><mi>log</mi><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">]</mo><mo>,</mo><mspace width=\"2em\" /><munder><mo>∑</mo><mi>j</mi></munder><msub><mi>w</mi><mi>j</mi></msub><mo>=</mo><mn>1</mn></mrow></math>",
            "mathmlSource": "\\mathcal L(\\theta)=\\sum_{j=1}^{J}w_j\\,\\mathbb E_{x\\sim D_j}[-\\log p_\\theta(x)],\\qquad\\sum_j w_j=1"
          },
          "plain": [
            "文本本身就提供了训练目标：前面的内容作为输入，后面的词元作为答案。为了持续预测正确，模型会利用语法、事实和代码结构等规律，训练信号因此可以从大量原始资料中获得。",
            "不同来源在训练中出现得越多，对参数更新的影响也越大。增加代码比例会让模型更频繁地处理程序结构；资料配比因此决定模型把多少计算花在不同类型的内容上。"
          ]
        },
        {
          "title": "清洗和去重怎样改变学到的内容？",
          "text": "同样的词元预算，重复模板与丰富内容提供的学习信息不同。",
          "paragraphs": [
            "正文提取去掉导航、菜单等与主体无关的文本，过滤移除明显破碎或低信息密度的片段。去重针对的是重复样本造成的过度加权：一段文本出现十次，就可能获得约十倍被采样的机会。去重并非抽象地追求文件更小，而是在改变训练期间各类内容的相对贡献。",
            "严格过滤还可能移除短代码、少数语言或特殊文体，因此质量需要结合目标任务判断。FineWeb 通过固定规模的小模型训练逐项比较处理步骤，而不是只比较过滤后文本看起来是否整齐。训练集与评估集还应控制内容交叉，让验证结果更多反映未见数据上的预测能力。"
          ],
          "worked": {
            "title": "重复如何改变权重",
            "text": "集合中一篇文章出现 9 次，另一篇出现 1 次，按记录均匀采样时前者概率为 90%；各保留一份后，两者变为各 50%。"
          },
          "plain": [
            "正文提取去掉菜单和网页模板，保留主要内容；过滤处理破碎或低信息密度的段落。这样，相同的训练词元预算可以更多地用于完整表达，减少反复预测无关模板的时间。",
            "同一篇文章出现十次，按记录抽样时就会获得更多学习机会。去重会重新平衡这些机会，让其他内容进入训练；评估清洗方法时，需要固定模型和训练量，比较未见资料上的表现。"
          ]
        },
        {
          "title": "模型更大与读得更多应该怎样分配？",
          "text": "规模规律帮助在固定预算下分配参数容量和数据训练量。",
          "paragraphs": [
            "对普通稠密 Transformer，可用训练计算量约为参数量乘训练词元数再乘常数来做一阶估算。增大参数会提高每个词元的训练成本，训练更多词元则增加更新次数。参数与数据的边际收益通常都会递减，因此把全部预算只用于增大模型，可能留下未充分训练的参数容量。",
            "Chinchilla 用不同参数规模与训练长度拟合损失曲面，寻找等计算预算上的低点。公式中的不可约项表示这个拟合模型下的损失下限，其值与数据和拟合设定有关。部署目标若包含大量重复推理，还需要把推理成本纳入目标；此时较小模型接受更多训练可能更符合总成本约束。"
          ],
          "equation": {
            "latex": "\\mathcal L(N,D)\\approx E+\\frac{A}{N^\\alpha}+\\frac{B}{D^\\beta},\\qquad C\\approx6ND",
            "plain": "L(N,D)≈E+A/N^α+B/D^β；C≈6ND",
            "terms": [
              {
                "symbol": "N",
                "meaning": "稠密模型参数量"
              },
              {
                "symbol": "D",
                "meaning": "训练词元数"
              },
              {
                "symbol": "A,B,α,β,E",
                "meaning": "由实验拟合的常数"
              },
              {
                "symbol": "C",
                "meaning": "近似训练 FLOPs，省略架构相关细节"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L(N,D)≈E+A/N^α+B/D^β；C≈6ND\"><mrow><mi mathvariant=\"script\">L</mi><mo stretchy=\"false\">(</mo><mi>N</mi><mo>,</mo><mi>D</mi><mo stretchy=\"false\">)</mo><mo>≈</mo><mi>E</mi><mo>+</mo><mfrac><mrow><mi>A</mi></mrow><mrow><msup><mi>N</mi><mi>α</mi></msup></mrow></mfrac><mo>+</mo><mfrac><mrow><mi>B</mi></mrow><mrow><msup><mi>D</mi><mi>β</mi></msup></mrow></mfrac><mo>,</mo><mspace width=\"2em\" /><mi>C</mi><mo>≈</mo><mn>6</mn><mi>N</mi><mi>D</mi></mrow></math>",
            "mathmlSource": "\\mathcal L(N,D)\\approx E+\\frac{A}{N^\\alpha}+\\frac{B}{D^\\beta},\\qquad C\\approx6ND"
          },
          "decision": {
            "title": "怎样使用规模规律",
            "text": "它给出指定数据与模型家族的预算分配估计；数据分布、结构和推理成本改变后，需要重新检验配比。"
          },
          "plain": [
            "更大的模型每处理一个词元都会消耗更多计算，读取更多词元则让训练持续更久。预算固定时，这两种投入需要共同安排，才能让模型容量和它实际接触的数据相互配合。",
            "规模规律通过一组不同大小、不同训练长度的实验，估计怎样分配预算能降低预测误差。若模型之后会被大量调用，还要计入每次运行成本，再决定模型大小与训练时长。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "原始数据 → 可用文本",
          "text": "正文提取、过滤、去重"
        },
        {
          "label": "来源配比 → 训练分布",
          "text": "改变模型反复接触的内容"
        },
        {
          "label": "参数量 × 训练词元",
          "text": "共同消耗计算预算"
        }
      ],
      "connections": [
        "llm-token-attention",
        "llm-post-training"
      ],
      "sources": [
        {
          "title": "FineWeb",
          "url": "https://arxiv.org/html/2406.17557v1",
          "focus": "第 3.2–3.4 节：正文提取、基础过滤与去重；图 10：处理步骤的影响"
        },
        {
          "title": "Chinchilla",
          "url": "https://arxiv.org/html/2203.15556v1",
          "focus": "第 3 节：参数量与训练词元的计算预算分配，尤其 IsoFLOP profiles"
        }
      ],
      "flow": {
        "title": "下一词预训练：网页文本怎样变成一次参数更新",
        "steps": [
          {
            "label": "整理训练文本",
            "input": "原始文档：文本、来源与章节信息",
            "operation": "提取正文，处理破碎内容，并对重复文段去重，再按来源设定抽样比例。这样可以控制每类内容进入训练的机会，让有限计算覆盖需要学习的语言、知识和程序结构。",
            "output": "清洗后的文段及抽样权重，送入分词与组批"
          },
          {
            "label": "构造预测目标",
            "input": "抽取的文段：字符串序列",
            "operation": "把文段转换成词元编号，组成固定预算的训练批次。将同一序列的后续词元作为预测目标，并标记有效位置，使模型能够在一次前向计算中得到多个位置的学习信号。",
            "output": "输入与目标：B×T 整数矩阵；有效位置标记：B×T"
          },
          {
            "label": "计算词元概率",
            "input": "输入编号：B×T；当前模型参数",
            "operation": "按照因果顺序读取已有词元，为每个位置计算下一个词元的词表概率。整个批次可以并行计算，位置掩码保证每个预测使用的内容与逐步生成时对应的可见范围一致。",
            "output": "预测概率：B×T×词表大小，送入误差计算"
          },
          {
            "label": "依据误差更新",
            "input": "预测概率、真实目标与有效位置标记",
            "operation": "取真实目标的预测概率计算平均误差，再沿计算图求出参数如何影响这个误差。优化器据此小幅调整权重，让下一轮更容易预测相似结构；新批次继续重复这一过程。",
            "output": "更新后的模型参数，进入下一批训练"
          }
        ],
        "caption": "图中采用下一词预测目标；资料配比决定模型看什么，预测误差决定参数怎样改变。"
      },
      "figures": [
        {
          "id": "chinchilla",
          "file": "chinchilla.png",
          "sourceUrl": "https://arxiv.org/pdf/2203.15556v1",
          "paperTitle": "Training Compute-Optimal Large Language Models",
          "authors": "Jordan Hoffmann 等",
          "year": 2022,
          "figure": "Figure 3",
          "page": 6,
          "alt": "Chinchilla 原论文等计算量曲线：左图在固定训练计算量下比较不同参数规模的最终损失，中图和右图拟合最佳参数量及训练 token 数随 FLOPs 增长的关系。",
          "reading": [
            "先看左图同一条曲线：它固定训练计算量，横轴是参数量，纵轴是最终训练损失；曲线最低处代表这份预算下较合适的模型大小。",
            "固定预算时，模型更大意味着能训练的 token 更少。曲线的谷底体现了参数规模与数据量之间的分配。",
            "再看中间和右边：作者把各个谷底汇总，拟合预算增加时参数量与训练 token 数怎样共同增长；两张图都使用对数坐标。"
          ],
          "guideIds": [
            "llm-pretraining-data"
          ],
          "context": "2022 年 Chinchilla 的计算预算研究，用于理解模型规模与训练数据量的权衡。",
          "width": 1801,
          "height": 524,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/chinchilla.png"
        }
      ],
      "diagrams": [
        {
          "id": "llm-pretraining-data-shifted-targets",
          "file": "llm-pretraining-data-shifted-targets.svg",
          "guideId": "llm-pretraining-data",
          "sectionIndex": 0,
          "title": "把同一段文字错开一位，就得到训练目标",
          "caption": "输入和目标错开一位，原始文本便能提供每个位置的预测答案。",
          "alt": "四个输入词元与右移一位的四个目标词元逐项对应，并标出一个位置的负对数概率损失。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-pretraining-data-shifted-targets.svg"
        },
        {
          "id": "llm-pretraining-data-dedup",
          "file": "llm-pretraining-data-dedup.svg",
          "guideId": "llm-pretraining-data",
          "sectionIndex": 1,
          "title": "重复文档改变抽样机会，去重重新分配预算",
          "caption": "同样等概率抽样时，A 的出现概率从 37.5% 变成 20%。",
          "alt": "原始八条记录中 A 重复三次，去重后五篇不同文档等概率进入训练。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-pretraining-data-dedup.svg"
        }
      ]
    }
  },
  {
    "id": "llm-post-training",
    "category": "llm",
    "track": "foundation",
    "title": "预训练、SFT、LoRA 与偏好优化各在改什么",
    "subtitle": "用一条对话和一次参数量计算区分训练目标与训练方式",
    "lead": "同一个模型可以先读大量文本，再学习回答格式，最后用偏好或环境反馈调整行为。理解这些阶段，要同时回答两个问题：损失函数要求模型学什么，以及哪些参数实际参与更新。",
    "level": "基础实作",
    "prerequisites": "Python、矩阵乘法、概率与梯度的基本概念",
    "objectives": [
      "1. 先把四个概念放在正确位置",
      "2. 一条 SFT 样本如何变成监督信号",
      "3. LoRA 节省的是哪一部分",
      "4. 用数值看懂 SFT 与 DPO",
      "5. 从偏好比较走向可验证的反馈"
    ],
    "sections": [
      {
        "title": "1. 先把四个概念放在正确位置",
        "paragraphs": [
          "预训练通常对大规模文本做下一 token 预测，学习语言、知识和模式。SFT 使用输入与理想回答，让模型学习如何完成指令；两者都可采用交叉熵，但数据分布与监督范围不同。",
          "LoRA 是更新参数的方法，可以用于 SFT，也可以用于 DPO 或强化学习。它冻结基础权重，只训练低秩增量。DPO 是偏好学习目标，需要同一问题的 chosen 与 rejected 回答；在线强化学习则让当前策略生成回答或执行操作，再从验证器、奖励模型或环境取得反馈。",
          "例如“给出相机内参标定步骤”：预训练数据可以是相机模型教材；SFT 数据是一条规范步骤回答；偏好数据是一对回答及相对好坏；环境反馈可以来自标定程序是否运行成功、重投影误差是否下降。不同信号塑造不同能力。"
        ]
      },
      {
        "title": "2. 一条 SFT 样本如何变成监督信号",
        "paragraphs": [
          "把对话按模型的 chat template 展平，得到 <user>、1+1?、<assistant>、2、<eos> 五个教学 token。向左移动后的四个预测目标分别是 1+1?、<assistant>、2、<eos>。如果只训练助手回答，损失 mask 是 [0,0,1,1]。",
          "被 mask 的用户 token 仍作为输入参与注意力，也会影响答案；只是这些位置的预测不计入损失。attention mask 控制“能看谁”，loss mask 控制“算谁的错”，两者用途不同。批次 padding 也应排除在有效损失分母之外。",
          "整理自己的资料问答时，先保留原始对话、出处、主题和拆分标识，再在训练前套模板。按原文或任务族拆分训练集与验证集，可以避免同一段资料的改写版本同时出现在两边。"
        ]
      },
      {
        "title": "3. LoRA 节省的是哪一部分",
        "paragraphs": [
          "对 W∈R^(d_out×d_in)，LoRA 令有效权重为 W+(α/r)BA，其中 A 是 r×d_in，B 是 d_out×r。d_in=d_out=4096、r=16 时，一块矩阵从 16777216 个可训练参数变成 131072 个，约占原矩阵 0.78125%。",
          "如果 32 层都对 Q、V 两个同尺寸投影加适配器，共训练 8388608 个参数。这个示例假设两个投影尺寸相同；GQA 模型的 V 投影可能更小，需要逐层按真实形状相加。基础权重、激活与缓存仍占内存。",
          "标准 LoRA 常令 A 随机初始化、B 为零，使初始增量为零。完成训练后，固定适配器可合并进 W；量化基础模型再训练适配器则属于 QLoRA 的常用设置。选 rank 时，用相同验证任务比较质量和资源，不能只看参数比例。"
        ],
        "formula": "W_eff = W + (α/r)BA\nN_LoRA = r(d_in + d_out)"
      },
      {
        "title": "4. 用数值看懂 SFT 与 DPO",
        "paragraphs": [
          "下面脚本仅依赖 Python 标准库。DPO 比较的是当前模型相对于参考模型，对 chosen 而非 rejected 增加了多少偏好。对数概率取回答 token 的和，问题 token 不计入；同一对候选在两模型中使用一致的模板与分词。"
        ],
        "formula": "z = β[(log π(y+|x) − log π(y−|x)) − (log π_ref(y+|x) − log π_ref(y−|x))]\nL_DPO = −log sigmoid(z)",
        "code": "import math\n# <user>, 1+1?, <assistant>, 2, <eos>\n# 4 个预测位置的真实目标概率\np_true = [0.8, 0.7, 0.6, 0.9]\nassistant_mask = [0, 0, 1, 1]  # 只监督 2 与 eos\nloss = -sum(m * math.log(p) for p, m in zip(p_true, assistant_mask)) / sum(assistant_mask)\nprint(\"assistant-only loss:\", round(loss, 6))\nd, rank, layers, projections = 4096, 16, 32, 2\nfull, adapter = d*d, rank*(d+d)\nprint(\"one matrix:\", full, \"LoRA:\", adapter)\nprint(\"trainable fraction:\", f\"{adapter/full:.5%}\")\nprint(\"all adapters:\", adapter*layers*projections)\n# 所有 logp 都是回答 token 的对数概率之和\npolicy_chosen, policy_rejected = -2.0, -4.0\nref_chosen, ref_rejected = -2.5, -3.5\nbeta = 0.1\nmargin = beta*((policy_chosen-policy_rejected)-(ref_chosen-ref_rejected))\ndpo = math.log1p(math.exp(-margin))\nprint(\"DPO margin:\", round(margin, 6), \"loss:\", round(dpo, 6))\n",
        "codeLanguage": "python",
        "expected": "assistant-only loss: 0.308093\none matrix: 16777216 LoRA: 131072\ntrainable fraction: 0.78125%\nall adapters: 8388608\nDPO margin: 0.1 loss: 0.644397"
      },
      {
        "title": "5. 从偏好比较走向可验证的反馈",
        "paragraphs": [
          "DPO 在给定偏好对上直接优化，不需要每个训练步骤都与环境交互。在线 RL 则先采样候选，再计算奖励并更新策略；代码任务可用单元测试，数学任务可用最终答案验证器，工具任务可用环境状态判定完成与否。",
          "可验证奖励适合有明确判定标准的任务。构造实验时，把训练题、验证题、验证器版本与生成预算固定，再比较成功率。若提高采样数量就能提高成功率，还要比较同等 token 预算；研究专题“推理时计算”会继续展开这个问题。",
          "复现顺序可以从 20 条人工检查过的 SFT 样本开始，先验证模板与 mask；再做少量样本过拟合检查；随后加入独立验证集，最后比较完整微调与 LoRA。每一步都留下模型输出，损失下降与实际回答改善需要同时观察。"
        ]
      }
    ],
    "exercise": {
      "question": "LoRA 与 DPO 可以同时使用吗？若 DPO 中当前模型等于参考模型，单条损失是多少？",
      "answer": "可以：DPO 决定目标，LoRA 决定被更新的参数。两模型相同时 z=0，损失 −log(0.5)=0.693147。将代码中的 policy 值改成对应 ref 值即可验证。"
    },
    "sources": [
      {
        "title": "Hugging Face SFT Trainer",
        "url": "https://huggingface.co/docs/trl/sft_trainer"
      },
      {
        "title": "LoRA 原论文",
        "url": "https://arxiv.org/abs/2106.09685"
      },
      {
        "title": "PEFT LoRA",
        "url": "https://huggingface.co/docs/peft/main/en/conceptual_guides/lora"
      },
      {
        "title": "DPO 原论文",
        "url": "https://arxiv.org/abs/2305.18290"
      },
      {
        "title": "Hugging Face DPO Trainer",
        "url": "https://huggingface.co/docs/trl/dpo_trainer"
      }
    ],
    "resourceIds": [
      "cs336",
      "cs224n",
      "hf-lora",
      "hf-dpo"
    ],
    "taskTitle": "一块 4096×4096 的权重，加 LoRA 后训练多少参数？",
    "quickSteps": [
      {
        "title": "核对回答掩码",
        "text": "运行标准库脚本，观察只有回答 2 与结束符的概率计入 SFT loss。"
      },
      {
        "title": "算适配器参数",
        "text": "对照 one matrix、LoRA 和 all adapters；将 rank 从 16 改成 8，看参数量减半。"
      },
      {
        "title": "看懂 DPO 的零点",
        "text": "把 policy 两个值分别改为对应 ref 值；DPO margin 变为 0，loss 变为 0.693147。"
      }
    ],
    "quickResult": "rank=16 时单矩阵适配器有 131072 个参数，占 0.78125%；32 层 Q/V 合计 8388608 个。",
    "knowledge": {
      "id": "llm-post-training",
      "category": "llm",
      "direction": "reasoning",
      "title": "指令微调、偏好学习与可验证奖励",
      "summary": "后训练用示范、偏好或可检查的结果改变模型行为；训练目标决定学什么，参数更新方法决定怎样付出训练成本。",
      "essentials": [
        {
          "title": "示范回答怎样改变模型的生成习惯？",
          "text": "指令微调决定监督内容，LoRA 决定权重增量如何表示。",
          "paragraphs": [
            "指令微调先按对话模板拼接问题和回答，再监督回答词元。问题虽然不计入损失，仍通过注意力影响预测。结束符通常也需要监督，让模型学会结束。分母应是有效回答词元数；把较长问题或填充也算进平均，会改变样本权重，使同样的回答误差得到不同训练力度。",
            "完整微调更新基础参数；LoRA 冻结基础权重，用两个低秩矩阵的乘积表示增量。它改变的是可优化参数空间，不改变交叉熵的定义。较小秩限制增量的自由度并减少梯度和优化器状态，但基础权重与激活仍存在，因此可训练参数比例不能直接等同于显存节省比例。"
          ],
          "equation": {
            "latex": "\\mathcal L_{\\mathrm{SFT}}=-\\frac{\\sum_t m_t\\log\\pi_\\theta(y_t\\mid x,y_{<t})}{\\sum_t m_t},\\qquad W_{\\mathrm{eff}}=W+\\frac{\\alpha}{r}BA",
            "plain": "L_SFT=−Σ m_t log πθ(y_t|x,y_<t)/Σ m_t；W_eff=W+(α/r)BA",
            "terms": [
              {
                "symbol": "x,y",
                "meaning": "问题与示范回答"
              },
              {
                "symbol": "m_t",
                "meaning": "有效监督位置"
              },
              {
                "symbol": "r",
                "meaning": "低秩增量的秩"
              },
              {
                "symbol": "A,B",
                "meaning": "形状 r×d_in 与 d_out×r 的可训练矩阵"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_SFT=−Σ m_t log πθ(y_t|x,y_&lt;t)/Σ m_t；W_eff=W+(α/r)BA\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mrow><mi mathvariant=\"normal\">S</mi><mi mathvariant=\"normal\">F</mi><mi mathvariant=\"normal\">T</mi></mrow></mrow></msub><mo>=</mo><mo>−</mo><mfrac><mrow><msub><mo>∑</mo><mi>t</mi></msub><msub><mi>m</mi><mi>t</mi></msub><mi>log</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>y</mi><mi>t</mi></msub><mo>∣</mo><mi>x</mi><mo>,</mo><msub><mi>y</mi><mrow><mo>&lt;</mo><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mrow><mrow><msub><mo>∑</mo><mi>t</mi></msub><msub><mi>m</mi><mi>t</mi></msub></mrow></mfrac><mo>,</mo><mspace width=\"2em\" /><msub><mi>W</mi><mrow><mrow><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">f</mi></mrow></mrow></msub><mo>=</mo><mi>W</mi><mo>+</mo><mfrac><mrow><mi>α</mi></mrow><mrow><mi>r</mi></mrow></mfrac><mi>B</mi><mi>A</mi></mrow></math>",
            "mathmlSource": "\\mathcal L_{\\mathrm{SFT}}=-\\frac{\\sum_t m_t\\log\\pi_\\theta(y_t\\mid x,y_{<t})}{\\sum_t m_t},\\qquad W_{\\mathrm{eff}}=W+\\frac{\\alpha}{r}BA"
          },
          "plain": [
            "指令微调把问题和示范回答放在一起，让模型学习回答中的后续词元。问题提供上下文，回答提供监督；当模型提高示范回答的概率，就会更常采用相应的表达方式和解题步骤。",
            "LoRA 用两块较小矩阵保存权重变化，训练时主要更新这些新增参数。它控制更新的规模，可以与指令微调或其他目标配合；原模型仍负责提供已有的语言和知识能力。"
          ]
        },
        {
          "title": "两个回答的好坏比较怎样用于训练？",
          "text": "偏好目标比较同一问题下两个完整回答的相对概率。",
          "paragraphs": [
            "DPO 为每个问题准备较好和较差两个回答，先分别累加回答词元的对数概率，得到序列分数。当前模型的好坏分数差，再减去参考模型的对应分数差，衡量模型相对原先增加了多少偏好。负对数 sigmoid 损失鼓励这个相对差值变大，因此参考模型参与定义优化目标。",
            "这与只提高好回答的监督训练不同：偏好目标同时使用较差回答提供的比较信息，而且比较的是相对参考分布的变化。标准序列对数概率是求和，改为按长度平均会改变目标。温度系数控制相对差值进入损失的尺度，训练时还要固定问题、分词和模板，才能比较同一事件的概率。"
          ],
          "equation": {
            "latex": "\\mathcal L_{\\mathrm{DPO}}=-\\log\\sigma\\!\\left(\\beta\\left[\\log\\frac{\\pi_\\theta(y^+|x)}{\\pi_{\\rm ref}(y^+|x)}-\\log\\frac{\\pi_\\theta(y^-|x)}{\\pi_{\\rm ref}(y^-|x)}\\right]\\right)",
            "plain": "L_DPO=−log sigmoid{β[log(πθ(y+|x)/πref(y+|x))−log(πθ(y−|x)/πref(y−|x))]}",
            "terms": [
              {
                "symbol": "y^+,y^-",
                "meaning": "较好与较差回答"
              },
              {
                "symbol": "π_ref",
                "meaning": "固定参考策略"
              },
              {
                "symbol": "β",
                "meaning": "相对偏好差值的尺度系数"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_DPO=−log sigmoid{β[log(πθ(y+|x)/πref(y+|x))−log(πθ(y−|x)/πref(y−|x))]}\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mrow><mi mathvariant=\"normal\">D</mi><mi mathvariant=\"normal\">P</mi><mi mathvariant=\"normal\">O</mi></mrow></mrow></msub><mo>=</mo><mo>−</mo><mi>log</mi><mi>σ</mi><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><mi>β</mi><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mi>log</mi><mfrac><mrow><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msup><mi>y</mi><mo>+</mo></msup><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo></mrow><mrow><msub><mi>π</mi><mrow><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi></mrow></msub><mo stretchy=\"false\">(</mo><msup><mi>y</mi><mo>+</mo></msup><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo></mrow></mfrac><mo>−</mo><mi>log</mi><mfrac><mrow><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msup><mi>y</mi><mo>−</mo></msup><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo></mrow><mrow><msub><mi>π</mi><mrow><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi></mrow></msub><mo stretchy=\"false\">(</mo><msup><mi>y</mi><mo>−</mo></msup><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo></mrow></mfrac><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow></mrow></math>",
            "mathmlSource": "\\mathcal L_{\\mathrm{DPO}}=-\\log\\sigma\\!\\left(\\beta\\left[\\log\\frac{\\pi_\\theta(y^+|x)}{\\pi_{\\rm ref}(y^+|x)}-\\log\\frac{\\pi_\\theta(y^-|x)}{\\pi_{\\rm ref}(y^-|x)}\\right]\\right)"
          },
          "worked": {
            "title": "参考模型相同时",
            "text": "若当前模型等于参考模型，两个对数比都为 0，单对样本的损失为 −log(1/2)≈0.693。"
          },
          "plain": [
            "偏好学习给同一问题准备两个回答，并标出更好的一项。DPO 会比较模型对两项回答的倾向，再与固定参考模型比较，推动当前模型进一步偏向较好的那一项回答。",
            "这种比较同时利用了较好和较差回答的信息。评分数据若更看重准确性，就会向准确的回答施加更强信号；偏好标准、回答样本和参考模型一起决定参数被推向哪个方向。"
          ]
        },
        {
          "title": "可检查的任务结果怎样变成奖励？",
          "text": "强化学习将采样轨迹的任务结果转成改变生成概率的信号。",
          "paragraphs": [
            "带可验证奖励的强化学习先从当前或近似当前策略采样回答，再用答案检查、单元测试或环境结果赋分。相对基线更好的轨迹得到正优势，更新倾向于提高这类轨迹的生成概率。相对较差轨迹则受到相反方向的调整，学习信号因此来自模型自己的探索及其结果。",
            "常见目标在期望奖励之外加入相对参考策略的散度约束，控制分布偏移。具体算法还会用重要性比率、裁剪或组内归一化稳定更新。这里给出的公式是目标层面的概括，不是某个算法的全部实现；奖励能验证哪些条件，便决定哪些成功行为可被稳定地反馈到训练。"
          ],
          "equation": {
            "latex": "J(\\theta)=\\mathbb E_{y\\sim\\pi_\\theta(\\cdot|x)}[R(x,y)]-\\beta D_{\\mathrm{KL}}(\\pi_\\theta(\\cdot|x)\\Vert\\pi_{\\rm ref}(\\cdot|x))",
            "plain": "J=E[y∼πθ][R(x,y)]−β KL(πθ || πref)",
            "terms": [
              {
                "symbol": "R",
                "meaning": "可检查结果产生的奖励"
              },
              {
                "symbol": "D_KL",
                "meaning": "策略分布相对参考分布的偏移量"
              },
              {
                "symbol": "β",
                "meaning": "奖励与分布约束之间的权重"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"J=E[y∼πθ][R(x,y)]−β KL(πθ || πref)\"><mrow><mi>J</mi><mo stretchy=\"false\">(</mo><mi>θ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mi>y</mi><mi>~</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo></mrow></msub><mo stretchy=\"false\">[</mo><mi>R</mi><mo stretchy=\"false\">(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">]</mo><mo>−</mo><mi>β</mi><msub><mi>D</mi><mrow><mrow><mi mathvariant=\"normal\">K</mi><mi mathvariant=\"normal\">L</mi></mrow></mrow></msub><mo stretchy=\"false\">(</mo><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mi>‖</mi><msub><mi>π</mi><mrow><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi></mrow></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo stretchy=\"false\">|</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "J(\\theta)=\\mathbb E_{y\\sim\\pi_\\theta(\\cdot|x)}[R(x,y)]-\\beta D_{\\mathrm{KL}}(\\pi_\\theta(\\cdot|x)\\Vert\\pi_{\\rm ref}(\\cdot|x))"
          },
          "decision": {
            "title": "信号选择",
            "text": "有理想答案用示范监督；有成对评价用偏好学习；有可重复执行的判定过程，可以用采样与奖励继续改进。"
          },
          "plain": [
            "带可验证奖励的强化学习先让模型尝试回答，再运行答案判定或代码测试。通过条件的回答得到较好奖励，策略更新提高这类回答的出现机会，模型由此利用自己的尝试继续学习。",
            "这一过程需要稳定的判定条件，例如计算结果是否正确、程序是否通过测试。训练还会控制每次更新的幅度，让模型逐步积累有效做法；奖励覆盖的条件决定了哪些行为能得到反馈。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "示范 → 指令微调",
          "text": "学习理想回答的条件概率"
        },
        {
          "label": "好坏对 → 偏好优化",
          "text": "调整回答之间的相对倾向"
        },
        {
          "label": "采样 → 验证 → 更新",
          "text": "根据任务结果改进生成策略"
        }
      ],
      "connections": [
        "llm-test-time-compute",
        "llm-pretraining-data"
      ],
      "sources": [
        {
          "title": "DPO",
          "url": "https://arxiv.org/abs/2305.18290",
          "focus": "第 4 节：由偏好对推导直接优化目标"
        },
        {
          "title": "DeepSeek-R1",
          "url": "https://arxiv.org/html/2501.12948v1",
          "focus": "第 2.2.1–2.2.2 节：组内相对奖励与基于规则的准确性奖励"
        },
        {
          "title": "LoRA",
          "url": "https://arxiv.org/abs/2106.09685",
          "focus": "第 4.1 节：低秩权重更新 W + BA"
        }
      ],
      "examplePurpose": "回答掩码、低秩参数量和 DPO 数值分别对应监督位置、训练成本与偏好目标。",
      "flow": {
        "title": "指令微调：对话示范怎样变成一次参数更新",
        "steps": [
          {
            "label": "编码对话样本",
            "input": "问题与示范回答：带角色的消息列表",
            "operation": "按照模型的对话格式加入角色和结束标记，再把整段内容转成词元编号。保留问题与回答的边界，使后续计算知道哪些内容提供上下文，哪些位置应该成为需要学习的目标。",
            "output": "词元编号：L 个整数；角色边界，送入监督标记"
          },
          {
            "label": "标注监督位置",
            "input": "词元编号与问题、回答的位置范围",
            "operation": "把后续词元作为预测目标，并给助手回答及相应结束位置设置有效标记。问题仍参与上下文读取，回答位置负责贡献训练误差，这样更新就能集中于希望模型学会的输出内容。",
            "output": "目标与标记：长度 L 的数组，等待预测结果"
          },
          {
            "label": "计算回答概率",
            "input": "对话编号、因果掩码与当前模型",
            "operation": "模型读取对话前缀，在各位置计算后续词元的概率分布。真实示范回答作为前缀逐步提供上下文，所有预测位置可以一起计算，为每个待监督目标得到对应的概率值。",
            "output": "词表概率：L×词表大小，交给监督误差计算"
          },
          {
            "label": "更新生成参数",
            "input": "词表概率、示范目标与监督标记",
            "operation": "只在有效位置累计真实目标的负对数概率，再按有效数量平均。利用这个误差求梯度并更新参数，使模型更倾向于生成示范回答；使用低秩适配器时更新选定的新增参数。",
            "output": "更新后的模型或适配器，送入下一轮训练与评估"
          }
        ],
        "caption": "图中展示指令微调的一次更新；偏好学习和可验证奖励训练分别使用不同的监督信号。"
      },
      "figures": [
        {
          "id": "lora",
          "file": "lora.png",
          "sourceUrl": "https://arxiv.org/pdf/2106.09685v2",
          "paperTitle": "LoRA: Low-Rank Adaptation of Large Language Models",
          "authors": "Edward J. Hu 等",
          "year": 2021,
          "figure": "Figure 1",
          "page": 1,
          "alt": "LoRA 原论文参数化图：输入 x 同时经过冻结权重 W 和低秩分支 A、B，两路输出相加为 h；A 随机初始化，B 初始化为零。",
          "reading": [
            "从底部 x 出发：左侧大矩阵 W 保留预训练能力，微调时它的权重保持固定。",
            "右侧先用 A 将输入映射到 r 维，再用 B 映射回输出维度；训练只更新这两个小矩阵。",
            "顶部把两路相加，即 h=Wx+BAx（省略缩放系数）。B 从零开始，让训练初始的新增分支输出为零。"
          ],
          "guideIds": [
            "llm-post-training"
          ],
          "context": "2021 年 LoRA 原论文的低秩更新机制，用于理解参数高效微调。",
          "width": 1801,
          "height": 1662,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/lora.png"
        },
        {
          "id": "dpo",
          "file": "dpo.png",
          "sourceUrl": "https://arxiv.org/pdf/2305.18290v3",
          "paperTitle": "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
          "authors": "Rafael Rafailov、Archit Sharma、Eric Mitchell、Stefano Ermon、Christopher D. Manning、Chelsea Finn",
          "year": 2023,
          "figure": "Figure 1",
          "page": 2,
          "alt": "DPO 原论文流程对比：左侧 RLHF 先用偏好对训练奖励模型，再以奖励优化语言模型；右侧 DPO 使用偏好对直接优化语言模型。",
          "reading": [
            "先看两边共有的数据：同一个问题有两个回答，标注指出更喜欢 y_w，而较少喜欢 y_l。",
            "看左图：先拟合奖励模型，再让语言模型采样回答、接受奖励，并通过强化学习更新。",
            "看右图：DPO 直接用偏好对更新语言模型。它比较当前模型相对参考模型对两种回答的倾向，并提高偏好回答的相对优势。"
          ],
          "guideIds": [
            "llm-post-training"
          ],
          "context": "2023 年 DPO 原论文的训练流程，用于比较奖励模型路线与直接偏好优化。",
          "width": 1801,
          "height": 372,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/dpo.png"
        }
      ],
      "diagrams": [
        {
          "id": "llm-post-training-sft-lora",
          "file": "llm-post-training-sft-lora.svg",
          "guideId": "llm-post-training",
          "sectionIndex": 0,
          "title": "监督位置与可训练参数，分别控制两个问题",
          "caption": "监督掩码选择回答目标；低秩适配器用 10 个参数构成一个 4×6 增量。",
          "alt": "上半部显示六段对话位置的监督掩码，下半部显示冻结权重加两个低秩矩阵乘积。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-post-training-sft-lora.svg"
        },
        {
          "id": "llm-post-training-dpo-ratio",
          "file": "llm-post-training-dpo-ratio.svg",
          "guideId": "llm-post-training",
          "sectionIndex": 1,
          "title": "DPO 比较的是：当前模型比参考模型更偏向谁",
          "caption": "DPO 用两个模型的回答概率比形成相对优势，推动偏好回答获得更高倾向。",
          "alt": "固定参考模型的较好与较差回答概率比为二，当前模型为四，相对对数优势为 ln2。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-post-training-dpo-ratio.svg"
        }
      ]
    }
  },
  {
    "id": "llm-test-time-compute",
    "category": "llm",
    "track": "frontier",
    "title": "推理时计算：多想、多采样与验证器怎样配合",
    "subtitle": "从候选发现率到真正提交答案的正确率",
    "lead": "接着 SFT 与偏好优化继续向前：训练决定候选分布，推理算法决定怎样花计算预算。2026 年的研究把这件事拆为单条轨迹延长、完整候选采样、部分轨迹搜索三类；这里用同一份候选池分析它们解决的不同问题。",
    "level": "研究专题",
    "prerequisites": "先阅读本板块的 Attention、后训练、RAG 与推理系统基础实作",
    "objectives": [
      "1. 先定义研究对象：模型加上选择算法",
      "2. 发现正确答案与选中正确答案相差一步",
      "3. 运行一次选择器重放",
      "4. 怎样设计可复现的小实验",
      "5. 与后训练和机器人规划连接"
    ],
    "sections": [
      {
        "title": "1. 先定义研究对象：模型加上选择算法",
        "paragraphs": [
          "“给更多计算”可以指让一次回答生成更长的推导、独立生成 N 个答案再投票，或在中途保留多个分支并用价值估计决定继续哪一条。三者使用计算的位置不同：单条路径、完成的叶子、尚未完成的前缀。",
          "2026 年 8 月 31 日修订的 Test-Time Scaling in Reasoning LLMs 用这种分类组织评估。它把提示模板、采样器、候选选择器、验证器与停止规则一起视为被比较的系统。换了任何一个组件，都可能改变最终成功率。",
          "一个手算预算：一次完整采样 1000 token，评分再用 200 token；总预算 4800 token 可运行四个候选加评分。若只统计生成 token，会把评分成本漏掉。对并行采样还应同时记录墙钟时间：总计算与等待时间回答不同问题。"
        ]
      },
      {
        "title": "2. 发现正确答案与选中正确答案相差一步",
        "paragraphs": [
          "有四个候选 [41,41,42,43]，正确答案是 42。候选池已经包含正确答案，但多数票返回 41；一个误把 41 打成高分的验证器也会失败。Pass@N 描述候选池里是否有成功样本，最终提交正确率还取决于选择规则。",
          "该论文用 20 个模型配置、120 道竞赛数学题、每题 80 次采样构建固定候选池，再让不同选择器重放相同候选子集。这种设计把“生成得更好”和“选择得更好”分开。附带正确答案的验证分数可用于诊断；部署时的验证器只能使用当时可获得的信息。",
          "若单次成功率是 p 且各次独立，至少成功一次的概率是 1−(1−p)^N。这个式子不描述多数票，也不适用于共享搜索状态造成依赖的候选。有限候选池的无放回估计则使用组合数。"
        ],
        "formula": "P(至少一次成功) = 1 − (1−p)^N\n固定池：Pass@k = 1 − C(n−c,k)/C(n,k)"
      },
      {
        "title": "3. 运行一次选择器重放",
        "paragraphs": [
          "下面不调用大模型，直接检查候选与选择器的关系。先看 candidate available 为 True 而两种选择都返回 41；再看三题候选池覆盖率和多数票正确率不同。将 scores 中正确答案对应的分数提高，可以单独改变选择器表现。"
        ],
        "code": "from collections import Counter\nfrom math import comb\n# 同一问题的四个候选答案；这里只用固定候选演示选择机制\nanswers = [41, 41, 42, 43]\nscores = [.92, .90, .85, .70]\ngold = 42\nvote = Counter(answers).most_common(1)[0][0]\nbest = answers[max(range(len(scores)), key=scores.__getitem__)]\nprint(\"candidate available:\", gold in answers)\nprint(\"majority:\", vote, \"score selection:\", best)\n# 正确候选存在，不代表投票或评分器能选中\nn, c, k = 10, 3, 4\npass_k = 1-comb(n-c,k)/comb(n,k)\nprint(\"finite-bank pass@4:\", round(pass_k, 6))\n# 假设独立采样且单次成功率固定为 p，理论至少成功一次的概率\np = .3\nfor budget in [1,2,4,8]:\n    print(\"samples\", budget, \"discovery\", round(1-(1-p)**budget, 4))\n# 同一份候选池对三个选择器重放\nbanks = [[42,41,41], [42,42,40], [40,41,43]]\nprint(\"bank availability:\", sum(gold in b for b in banks)/len(banks))\nprint(\"vote accuracy:\", sum(Counter(b).most_common(1)[0][0]==gold for b in banks)/len(banks))\n",
        "codeLanguage": "python",
        "expected": "candidate available: True\nmajority: 41 score selection: 41\nfinite-bank pass@4: 0.833333\nsamples 1 discovery 0.3\nsamples 2 discovery 0.51\nsamples 4 discovery 0.7599\nsamples 8 discovery 0.9424\nbank availability: 0.6666666666666666\nvote accuracy: 0.3333333333333333"
      },
      {
        "title": "4. 怎样设计可复现的小实验",
        "paragraphs": [
          "选 30 道有程序验证器的题，固定模型、提示与解码参数。为每题保存 16 个候选、token 数、最终答案和验证结果。在同一候选池上重放 N=1、2、4、8、16 的投票、打分选择与程序验证选择。",
          "绘制两条曲线：候选发现率与最终提交正确率。前者上涨而后者不涨，优先修复验证器或选择规则；两者都低，检查模型生成、任务理解与采样多样性。重复不同随机候选子集，给出波动范围。",
          "验证器也需要独立测试：构造答案正确但推导有错、答案错误却措辞流畅、代码只通过部分测试等候选。记录它的误接受与误拒绝。把验证器调用数、生成 token、延迟单列后，才能判断额外计算用在哪里最划算。"
        ]
      },
      {
        "title": "5. 与后训练和机器人规划连接",
        "paragraphs": [
          "后训练可让模型更常生成可验证的候选；推理搜索在固定模型上分配预算，两者可组合。机器人任务中，候选可以是一组抓取位姿或动作计划，验证器可以检查 IK 可达性、碰撞与约束，执行反馈再决定下一轮计划。",
          "设计这种闭环时，把静态可检查项与需要执行后观察的项分开：可达性可在仿真中先算，物体是否真的被抓住需要视觉或传感器反馈。这个区分把推理时计算连到长期 Agent 的环境交互。"
        ]
      }
    ],
    "exercise": {
      "question": "模型的 Pass@16 比 Pass@4 高，能否直接断定采用 16 次采样的产品效果更好？",
      "answer": "还要比较选择器最终正确率、验证器成本与延迟。更多候选可能增加发现率，也可能让错误的高分候选更容易胜出。固定候选池并重放同一选择规则，能够把这两个效应分开。"
    },
    "sources": [
      {
        "title": "Test-Time Scaling · v2，2026-08-31",
        "url": "https://arxiv.org/html/2608.04001v2"
      },
      {
        "title": "论文的公开数据与复现入口",
        "url": "https://mohsenhariri.github.io/scorio/tts"
      }
    ],
    "resourceIds": [
      "cs336"
    ],
    "taskTitle": "四个候选里有正确答案，为什么还是选错？",
    "quickSteps": [
      {
        "title": "运行固定候选池",
        "text": "用标准库脚本观察 [41,41,42,43]：正确答案存在，多数票却返回 41。"
      },
      {
        "title": "只改验证器",
        "text": "把第三个 score 改成 0.99，保持候选不变；检查 score selection 是否变成 42。"
      },
      {
        "title": "区分两项指标",
        "text": "比较 bank availability 与 vote accuracy；前者检查能否找到正确候选，后者检查最终选择。"
      }
    ],
    "quickResult": "原始脚本 candidate available 为 True，但两种选择都为 41；候选覆盖率 2/3，多数票正确率 1/3。",
    "knowledge": {
      "id": "llm-test-time-compute",
      "category": "llm",
      "direction": "reasoning",
      "title": "推理时计算与验证",
      "summary": "推理时计算在固定模型上分配更多生成、搜索和验证预算；效果取决于候选如何产生，也取决于最终怎样选中答案。",
      "essentials": [
        {
          "title": "模型运行时可以把额外计算花在哪里？",
          "text": "增加计算可以延长一条轨迹，也可以增加候选或展开搜索分支。",
          "paragraphs": [
            "单轨迹延长让同一个回答继续展开、自检或修正；候选采样从同一问题产生多条完整回答；前缀搜索则在中间状态就比较分支并决定继续谁。前两种主要在完成后选择，后一种会改变尚未完成候选的生成过程，因此候选之间的统计关系和调度成本不同。",
            "预算不能只写采样次数。不同回答可能长短悬殊，验证器也会生成词元或执行程序。总生成量衡量计算负担，墙钟延迟还受到并行度和工具等待影响。在同一组任务上固定预算，再比较最终质量，可以区分模型能力提升与单纯支付了更多计算的影响。"
          ],
          "equation": {
            "latex": "C_{\\rm total}=\\sum_{i=1}^{K}C_{\\rm gen}^{(i)}+\\sum_{j=1}^{M}C_{\\rm verify}^{(j)}+C_{\\rm search}",
            "plain": "C_total=Σ_i C_gen(i)+Σ_j C_verify(j)+C_search",
            "terms": [
              {
                "symbol": "C_gen",
                "meaning": "生成候选的成本"
              },
              {
                "symbol": "C_verify",
                "meaning": "验证或评分成本"
              },
              {
                "symbol": "C_search",
                "meaning": "搜索控制等额外成本；各项采用同一成本单位"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"C_total=Σ_i C_gen(i)+Σ_j C_verify(j)+C_search\"><mrow><msub><mi>C</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">l</mi></mrow></msub><mo>=</mo><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>K</mi></mrow></munderover><msubsup><mi>C</mi><mrow><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">n</mi></mrow><mrow><mo stretchy=\"false\">(</mo><mi>i</mi><mo stretchy=\"false\">)</mo></mrow></msubsup><mo>+</mo><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>M</mi></mrow></munderover><msubsup><mi>C</mi><mrow><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">y</mi></mrow><mrow><mo stretchy=\"false\">(</mo><mi>j</mi><mo stretchy=\"false\">)</mo></mrow></msubsup><mo>+</mo><msub><mi>C</mi><mrow><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">h</mi></mrow></msub></mrow></math>",
            "mathmlSource": "C_{\\rm total}=\\sum_{i=1}^{K}C_{\\rm gen}^{(i)}+\\sum_{j=1}^{M}C_{\\rm verify}^{(j)}+C_{\\rm search}"
          },
          "plain": [
            "模型可以沿同一条思路继续推导，也可以生成多个完整答案，再进行选择。还有一种方法会在推导途中保留分支，优先扩展更有希望的部分，三种方法把计算放在不同位置。",
            "比较这些方法时，需要同时计算生成、验证和搜索的开销。四个短回答与四个长回答的成本不同；总词元量反映计算投入，实际等待时间还受到并行运行和工具调用的影响。"
          ]
        },
        {
          "title": "为什么找到正确答案后还需要选择？",
          "text": "候选中存在正确解，是选择成功的前提，不是最终成功本身。",
          "paragraphs": [
            "若每次独立采样的成功率固定为 p，连续 K 次都失败的概率为失败率的 K 次方，取补集就得到至少一次成功的概率。这个结果描述候选池的发现能力。多数票、评分器或其他选择规则还需要辨认正确候选，重复生成相同错误也不会自动形成有效的多样性。",
            "当最终输出必须从候选池中选取时，总成功率等于发现正确候选的概率，乘以已发现条件下选中它的概率。这样能明确两类瓶颈：没有可用解需要改善生成或搜索，已有可用解却没选中需要改善验证和排序。共享候选池的重放实验可以单独比较第二类能力。"
          ],
          "equation": {
            "latex": "P(\\mathrm{available})=1-(1-p)^K,\\qquad P(\\mathrm{success})=P(\\mathrm{available})P(\\mathrm{select\\ correct}\\mid\\mathrm{available})",
            "plain": "P(存在正确解)=1−(1−p)^K；P(成功)=P(存在正确解)×P(选对|已存在)",
            "terms": [
              {
                "symbol": "p",
                "meaning": "独立同分布采样的单次成功率"
              },
              {
                "symbol": "K",
                "meaning": "候选数量"
              },
              {
                "symbol": "available",
                "meaning": "候选池至少包含一个正确解"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"P(存在正确解)=1−(1−p)^K；P(成功)=P(存在正确解)×P(选对|已存在)\"><mrow><mi>P</mi><mo stretchy=\"false\">(</mo><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">b</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">e</mi></mrow><mo stretchy=\"false\">)</mo><mo>=</mo><mn>1</mn><mo>−</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>p</mi><msup><mo stretchy=\"false\">)</mo><mi>K</mi></msup><mo>,</mo><mspace width=\"2em\" /><mi>P</mi><mo stretchy=\"false\">(</mo><mrow><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">u</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">s</mi></mrow><mo stretchy=\"false\">)</mo><mo>=</mo><mi>P</mi><mo stretchy=\"false\">(</mo><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">b</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">e</mi></mrow><mo stretchy=\"false\">)</mo><mi>P</mi><mo stretchy=\"false\">(</mo><mrow><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">t</mi><mtext> </mtext><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">t</mi></mrow><mo>∣</mo><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">b</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">e</mi></mrow><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "P(\\mathrm{available})=1-(1-p)^K,\\qquad P(\\mathrm{success})=P(\\mathrm{available})P(\\mathrm{select\\ correct}\\mid\\mathrm{available})"
          },
          "worked": {
            "title": "从上限到实际输出",
            "text": "p=0.3、K=4 时发现率为 1−0.7⁴≈75.99%；若发现后仅有 80% 能被选中，总成功率约 60.79%。"
          },
          "plain": [
            "多个候选中只要出现一次正确解，生成阶段就提供了成功的机会。最终结果还取决于选择器能否识别它：多数票看答案是否常见，验证器则检查条件或给出质量分数。",
            "例如四个候选中三个犯了相同错误，多数票会偏向那个错误。分别观察正确候选是否出现、最终是否选中，可以看出应该继续改善生成能力，还是重点改善检查与选择过程。"
          ]
        },
        {
          "title": "怎样知道验证器把计算用对了地方？",
          "text": "完整答案评分关注最终结果，中间状态价值估计后续成功的可能性。",
          "paragraphs": [
            "完整答案验证器判断当前产物能否满足条件，前缀价值估计则判断从这个中间状态继续执行能否成功。一个还未完成的推导没有最终答案，却可能是一条很好的路径。搜索若直接用文本流畅程度或当前长度代替剩余成功概率，就可能把计算分给容易写而难以完成的分支。",
            "程序验证提供明确结果，学习型评分适合更难直接检查的内容，二者也可以结合。测试验证器时，需要包含措辞好但结论错、只通过部分条件和需要后续执行的候选。2026 年推理时计算研究强调记录候选、选择规则与停止条件，使完整系统的实际正确率能被复现。"
          ],
          "equation": {
            "latex": "V^\\pi(s)=\\mathbb E_{\\tau\\sim\\pi(\\cdot|s)}[R(\\tau)]",
            "plain": "Vπ(s)=E[从状态 s 按策略 π 继续得到的最终奖励]",
            "terms": [
              {
                "symbol": "s",
                "meaning": "尚未完成的推理或环境状态"
              },
              {
                "symbol": "τ",
                "meaning": "后续轨迹"
              },
              {
                "symbol": "R",
                "meaning": "完整任务的最终评价"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Vπ(s)=E[从状态 s 按策略 π 继续得到的最终奖励]\"><mrow><msup><mi>V</mi><mi>π</mi></msup><mo stretchy=\"false\">(</mo><mi>s</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mi>τ</mi><mi>~</mi><mi>π</mi><mo stretchy=\"false\">(</mo><mo>·</mo><mo stretchy=\"false\">|</mo><mi>s</mi><mo stretchy=\"false\">)</mo></mrow></msub><mo stretchy=\"false\">[</mo><mi>R</mi><mo stretchy=\"false\">(</mo><mi>τ</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">]</mo></mrow></math>",
            "mathmlSource": "V^\\pi(s)=\\mathbb E_{\\tau\\sim\\pi(\\cdot|s)}[R(\\tau)]"
          },
          "decision": {
            "title": "如何判断扩展方向",
            "text": "发现率高而最终质量低，优先改选择器；两者都低，优先检查候选生成、任务表征和搜索分配。"
          },
          "plain": [
            "程序测试可以检查具体答案和产物，学习型验证器可以评估更开放的质量。检查完整答案关注当前是否完成，评估中间步骤则关注沿这条路径继续下去是否更有希望成功。",
            "让不同选择器处理同一份候选，可以直接比较它们辨认答案的能力。再把验证成本和等待时间放在一起，就能判断增加候选或加强验证，哪一种更适合当前任务和预算。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "模型 → 候选",
          "text": "采样分布决定可能找到什么"
        },
        {
          "label": "候选 → 验证",
          "text": "检查结果或估计完成价值"
        },
        {
          "label": "选择 → 最终答案",
          "text": "实际成功率还取决于选择规则"
        }
      ],
      "connections": [
        "llm-post-training",
        "llm-agent-memory"
      ],
      "sources": [
        {
          "title": "Test-Time Scaling · v2",
          "url": "https://arxiv.org/html/2608.04001v2",
          "focus": "第 2.1 节：三种推理机制；第 4.2 节：固定候选池与选择器重放"
        },
        {
          "title": "DeepSeek-R1",
          "url": "https://arxiv.org/html/2501.12948v1",
          "focus": "第 2.3.3 节：拒绝采样与监督微调如何复用高质量生成结果"
        }
      ],
      "frontier": {
        "title": "从候选发现率走向完整推理系统",
        "text": "2026 年的研究将采样、选择、验证和停止规则共同纳入评估，区分候选上限与实际提交质量。",
        "url": "https://arxiv.org/html/2608.04001v2",
        "date": "2026.08.31"
      },
      "examplePurpose": "固定候选池说明：正确答案已经出现时，多数票和错误评分仍可能选择失败。",
      "flow": {
        "title": "多候选推理：一个问题怎样得到可检查的最终答案",
        "steps": [
          {
            "label": "设定生成预算",
            "input": "问题、可用计算预算与答案检查规则",
            "operation": "先明确要生成多少候选、每个候选可用多少词元，以及验证器如何判断结果。把生成和验证都纳入预算，后续就能在相同任务条件下比较候选数量、选择质量和实际耗时。",
            "output": "固定的问题模板、采样设置和验证规则"
          },
          {
            "label": "生成多个候选",
            "input": "同一问题与已设定的采样预算",
            "operation": "从模型的输出分布生成多份完整回答，分别保存内容和使用的词元数。不同采样过程提供不同解题尝试，保留完整记录可以让后续选择器在同一候选集合上进行检查和比较。",
            "output": "K 个候选回答及各自成本，送入验证器"
          },
          {
            "label": "逐项验证评分",
            "input": "候选回答与任务检查规则",
            "operation": "对每个候选运行答案检查、程序测试或质量评分，并记录通过的条件及具体反馈。验证结果把候选的实际表现变成可比较的信息，帮助下一步从多份回答中确定最终提交项。",
            "output": "每个候选的验证结果、分数与反馈"
          },
          {
            "label": "按规则选答案",
            "input": "候选内容、验证结果与选择规则",
            "operation": "按预先规定的通过条件和排序规则选出答案，并附上相关验证结果。记录最终是否完成任务，同时保留候选池中曾经出现的正确解，便能分别分析生成机会与选择能力。",
            "output": "最终答案、验证记录及整次运行成本"
          }
        ],
        "caption": "这里展示生成完整候选后再验证选择的流程；候选发现率与最终提交正确率分别衡量生成和选择。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "llm-test-time-compute-compute-shapes",
          "file": "llm-test-time-compute-compute-shapes.svg",
          "guideId": "llm-test-time-compute",
          "sectionIndex": 0,
          "title": "额外计算可以延长轨迹、增加候选或探索分支",
          "caption": "计算可以分配到轨迹长度、独立尝试数量或搜索分支，三者结构不同。",
          "alt": "三种生成计算结构：一条六步链、三条两步链，以及带分支的六节点搜索树。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-test-time-compute-compute-shapes.svg"
        },
        {
          "id": "llm-test-time-compute-candidate-selection",
          "file": "llm-test-time-compute-candidate-selection.svg",
          "guideId": "llm-test-time-compute",
          "sectionIndex": 1,
          "title": "候选里有正确解，选择器还要把它找出来",
          "caption": "相同错误可能获得多数票，验证器通过任务条件识别正确候选。",
          "alt": "四个候选中三个给出十二、一个给出十五，多数票选择十二，算式验证选择十五。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-test-time-compute-candidate-selection.svg"
        }
      ]
    }
  },
  {
    "id": "multimodal-alignment",
    "category": "llm",
    "title": "视觉编码与跨模态对齐",
    "subtitle": "多模态理解将图像变成可供语言模型读取的表示；视觉编码负责提取信息，对齐训练建立视觉内容与语言表达的联系。",
    "lead": "多模态理解将图像变成可供语言模型读取的表示；视觉编码负责提取信息，对齐训练建立视觉内容与语言表达的联系。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "CLIP",
        "url": "https://arxiv.org/abs/2103.00020",
        "focus": "第 2.3 节与图 1：图文双编码器和对比训练目标"
      },
      {
        "title": "LLaVA · Visual Instruction Tuning",
        "url": "https://arxiv.org/html/2304.08485v2",
        "focus": "第 4.1 节和图 1：编码器、投影器与语言模型；第 4.2 节：两阶段训练"
      }
    ],
    "resourceIds": [
      "clip",
      "openvla"
    ],
    "knowledge": {
      "id": "multimodal-alignment",
      "category": "llm",
      "direction": "multimodal-understanding",
      "title": "视觉语言模型：跨模态对齐与论文精读",
      "summary": "图像怎样变成语言模型能读取的信息？从图文对齐、视觉桥接到图像问答，再到多模态检索与像素分割，沿八篇论文拆开结构、训练目标和数据流。",
      "essentials": [
        {
          "title": "一张图片怎样进入语言模型的计算？",
          "text": "编码器提取图像信息，投影器把视觉表示接入语言模型的输入接口。",
          "paragraphs": [
            "视觉编码器通常把图像划成局部块，再用网络让这些块交换信息。得到的每个向量既保留局部线索，也可以包含周围语境。块数随图像分辨率和切块方式变化：更多块能够保留更细的文字或小物体，同时增加后续注意力需要处理的序列长度，形成细节与计算量之间的直接联系。",
            "视觉特征与词嵌入的维度常不相同，线性层或小型多层网络负责投影。维度匹配只保证矩阵能连接，语义能否被语言模型使用仍取决于训练信号。投影器不必把图片翻译成离散词汇，而是产生连续的视觉输入向量，让语言骨干在关注这些向量时获得与答案有关的信息。"
          ],
          "equation": {
            "latex": "Z=E_{\\rm vision}(I)\\in\\mathbb R^{n\\times d_v},\\qquad H_v=ZW+b\\in\\mathbb R^{n\\times d_\\ell}",
            "plain": "Z=E_vision(I)，Z 为 n×d_v；H_v=ZW+b，为 n×d_ℓ",
            "terms": [
              {
                "symbol": "n",
                "meaning": "视觉块数量"
              },
              {
                "symbol": "d_v,d_ℓ",
                "meaning": "视觉特征与语言输入的维度"
              },
              {
                "symbol": "W",
                "meaning": "d_v×d_ℓ 的可训练投影矩阵"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Z=E_vision(I)，Z 为 n×d_v；H_v=ZW+b，为 n×d_ℓ\"><mrow><mi>Z</mi><mo>=</mo><msub><mi>E</mi><mrow><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">n</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>I</mi><mo stretchy=\"false\">)</mo><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mrow><mi>n</mi><mo>×</mo><msub><mi>d</mi><mi>v</mi></msub></mrow></msup><mo>,</mo><mspace width=\"2em\" /><msub><mi>H</mi><mi>v</mi></msub><mo>=</mo><mi>Z</mi><mi>W</mi><mo>+</mo><mi>b</mi><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mrow><mi>n</mi><mo>×</mo><msub><mi>d</mi><mi>ℓ</mi></msub></mrow></msup></mrow></math>",
            "mathmlSource": "Z=E_{\\rm vision}(I)\\in\\mathbb R^{n\\times d_v},\\qquad H_v=ZW+b\\in\\mathbb R^{n\\times d_\\ell}"
          },
          "worked": {
            "title": "接口不等于文字转换",
            "text": "256 个视觉块、视觉维度 1024、语言维度 4096 时，线性投影把 256×1024 变成 256×4096，视觉块数仍是 256。"
          },
          "plain": [
            "视觉编码器先把图片变成多组数字特征，保存物体、纹理和位置关系。投影器再把这些特征变成语言模型接受的维度，图片由此以连续向量的形式与文字一起进入后续计算。",
            "投影器的作用是连接两个表示空间，训练则让这种连接具有语义作用。当回答误差传回视觉接口，模型会逐渐学会哪些图像特征有助于理解问题，以及如何在生成时读取它们。"
          ]
        },
        {
          "title": "模型怎样学会图片与文字之间的对应？",
          "text": "正确图文配对在共享空间中应比批次内错误配对更相似。",
          "paragraphs": [
            "CLIP 分别计算图像和文本向量，将它们归一化后用点积表示余弦相似度。一个批次有 N 对图文，就形成 N×N 的相似度矩阵，对角线是已知配对。逐行分类是在一张图对应的多个文本中找正确项，逐列分类则是在一段文字对应的多个图像中找正确项。",
            "两种方向的交叉熵共同提高配对相似度并压低竞争配对。温度越低，分数差经指数变换后越尖锐，梯度更集中于难以区分的候选。学到的表示适合检索或零样本分类，但对比目标本身不训练语言解码器，也不要求详细描述图中每个区域，生成回答还需要额外的条件生成训练。"
          ],
          "equation": {
            "latex": "S_{ij}=\\frac{\\hat v_i^\\top\\hat t_j}{\\tau},\\quad \\mathcal L=-\\frac{1}{2N}\\sum_i\\left[\\log\\frac{e^{S_{ii}}}{\\sum_j e^{S_{ij}}}+\\log\\frac{e^{S_{ii}}}{\\sum_j e^{S_{ji}}}\\right]",
            "plain": "S[i,j]=单位图像向量ᵀ×单位文本向量/τ；L 为图→文与文→图交叉熵的平均",
            "terms": [
              {
                "symbol": "v̂_i,t̂_j",
                "meaning": "归一化的图像与文本表示"
              },
              {
                "symbol": "τ",
                "meaning": "相似度温度"
              },
              {
                "symbol": "N",
                "meaning": "批次内配对数量"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"S[i,j]=单位图像向量ᵀ×单位文本向量/τ；L 为图→文与文→图交叉熵的平均\"><mrow><msub><mi>S</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mfrac><mrow><msubsup><mover accent=\"true\"><mi>v</mi><mo>^</mo></mover><mi>i</mi><mo>⊤</mo></msubsup><msub><mover accent=\"true\"><mi>t</mi><mo>^</mo></mover><mi>j</mi></msub></mrow><mrow><mi>τ</mi></mrow></mfrac><mo>,</mo><mspace width=\"1em\" /><mi mathvariant=\"script\">L</mi><mo>=</mo><mo>−</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mn>2</mn><mi>N</mi></mrow></mfrac><munder><mo>∑</mo><mi>i</mi></munder><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mi>log</mi><mfrac><mrow><msup><mi>e</mi><mrow><msub><mi>S</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></mrow></msup></mrow><mrow><msub><mo>∑</mo><mi>j</mi></msub><msup><mi>e</mi><mrow><msub><mi>S</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub></mrow></msup></mrow></mfrac><mo>+</mo><mi>log</mi><mfrac><mrow><msup><mi>e</mi><mrow><msub><mi>S</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></mrow></msup></mrow><mrow><msub><mo>∑</mo><mi>j</mi></msub><msup><mi>e</mi><mrow><msub><mi>S</mi><mrow><mi>j</mi><mi>i</mi></mrow></msub></mrow></msup></mrow></mfrac><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
            "mathmlSource": "S_{ij}=\\frac{\\hat v_i^\\top\\hat t_j}{\\tau},\\quad \\mathcal L=-\\frac{1}{2N}\\sum_i\\left[\\log\\frac{e^{S_{ii}}}{\\sum_j e^{S_{ij}}}+\\log\\frac{e^{S_{ii}}}{\\sum_j e^{S_{ji}}}\\right]"
          },
          "plain": [
            "对比学习使用成对图片和描述，让正确配对的向量更接近，同时拉开批次内其他配对。CLIP 用这一目标训练图像和文字编码器，使输入可以根据语义相似度相互检索。",
            "生成式对齐让模型根据图片写描述或回答问题，用正确回答的概率来训练。这种目标直接要求视觉特征参与文字生成，因此同一张图片可以随着不同问题被读取出不同内容。"
          ]
        },
        {
          "title": "问答训练为什么需要保留图像细节？",
          "text": "回答损失要求视觉表示真正帮助语言模型完成当前问题。",
          "paragraphs": [
            "把投影后的视觉向量与文字问题共同输入语言骨干，再监督回答词元，就能用生成误差反向训练视觉接口。若图像缺失某种答案所需的信息，语言模型只能依靠语言先验；训练数据需要覆盖图文依赖关系，才能推动模型关注视觉证据，而不是仅从问题措辞猜测答案。",
            "LLaVA 的分阶段训练先用图文数据调整投影接口，再用视觉指令数据训练问答行为。可见掩码决定回答能够读取哪些视觉和文字位置，损失掩码则只选择要监督的输出位置。一个视觉向量可以参与许多回答词元的预测，同时完全不作为词表分类目标，输入表示与输出监督应分开理解。"
          ],
          "equation": {
            "latex": "\\mathcal L_{\\rm VLM}=-\\sum_t\\log p_\\theta(y_t\\mid H_v,q,y_{<t})",
            "plain": "L_VLM=−Σ_t log pθ(y_t | H_v,q,y_<t)",
            "terms": [
              {
                "symbol": "H_v",
                "meaning": "连续视觉输入表示"
              },
              {
                "symbol": "q",
                "meaning": "文字问题"
              },
              {
                "symbol": "y_t",
                "meaning": "回答中的第 t 个词元"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_VLM=−Σ_t log pθ(y_t | H_v,q,y_&lt;t)\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">V</mi><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">M</mi></mrow></msub><mo>=</mo><mo>−</mo><munder><mo>∑</mo><mi>t</mi></munder><mi>log</mi><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>y</mi><mi>t</mi></msub><mo>∣</mo><msub><mi>H</mi><mi>v</mi></msub><mo>,</mo><mi>q</mi><mo>,</mo><msub><mi>y</mi><mrow><mo>&lt;</mo><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "\\mathcal L_{\\rm VLM}=-\\sum_t\\log p_\\theta(y_t\\mid H_v,q,y_{<t})"
          },
          "decision": {
            "title": "选择对齐目标",
            "text": "跨模态检索直接优化配对相似度；需要描述、问答或按指令解释图像时，需要条件生成监督。"
          },
          "plain": [
            "“图中有什么”和“标签写了什么”需要不同的视觉信息。前者重视物体与场景，后者需要较细的文字特征；训练数据与图像分辨率共同影响模型能够获取和使用哪些线索。",
            "视觉指令微调把图片、问题和回答共同用于训练。回答位置产生误差，图片位置提供条件，模型因此学会按问题寻找视觉内容，再把相关信息组织成读者能够理解的回答。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "像素 → 视觉特征",
          "text": "编码器提取图像内容与空间关系"
        },
        {
          "label": "视觉特征 → 语言输入",
          "text": "投影器匹配表示接口"
        },
        {
          "label": "问题 + 视觉表示 → 回答",
          "text": "对齐与指令训练建立内容对应"
        }
      ],
      "connections": [
        "llm-token-attention",
        "multimodal-video",
        "vla-handbook"
      ],
      "sources": [
        {
          "title": "CLIP",
          "url": "https://arxiv.org/abs/2103.00020",
          "focus": "第 2.3 节与图 1：图文双编码器和对比训练目标"
        },
        {
          "title": "LLaVA · Visual Instruction Tuning",
          "url": "https://arxiv.org/html/2304.08485v2",
          "focus": "第 4.1 节和图 1：编码器、投影器与语言模型；第 4.2 节：两阶段训练"
        }
      ],
      "comparison": {
        "headers": [
          "目标",
          "学习的关系",
          "典型输出"
        ],
        "rows": [
          [
            "对比对齐",
            "图文配对的相似度",
            "检索分数或表示"
          ],
          [
            "生成式对齐",
            "视觉条件下的词元概率",
            "描述或回答"
          ]
        ]
      },
      "flow": {
        "title": "视觉问答：图片和问题怎样变成文字回答",
        "steps": [
          {
            "label": "编码图片内容",
            "input": "图片：H×W×3 像素数组",
            "operation": "把图片划成局部块，用视觉网络计算每块的特征，并让不同位置交换上下文。这样可以把像素转为与对象、纹理和空间关系相关的表示，供后续语言模型按问题读取。",
            "output": "视觉特征 Z：N×d_v，送入投影器"
          },
          {
            "label": "投影视觉特征",
            "input": "视觉特征 Z：N×d_v",
            "operation": "通过可训练映射调整每个视觉向量的维度，使它与语言模型的词向量宽度一致。训练期间映射会随回答误差调整，让输出逐渐成为语言模型能够利用的图像信息接口。",
            "output": "视觉输入 H_v：N×d，送入图文联合输入"
          },
          {
            "label": "联合读取图文",
            "input": "N 个视觉向量与 M 个问题词向量",
            "operation": "把视觉表示和文字问题组成输入，由注意力建立问题词语与图像区域的联系。每层根据当前问题汇集相关视觉内容，使回答位置的表示逐渐包含需要描述的对象和关系。",
            "output": "带图像条件的上下文表示，送入回答解码"
          },
          {
            "label": "逐词生成回答",
            "input": "图文上下文与已生成的回答前缀",
            "operation": "从当前表示计算下一个回答词元的概率，选出词元并接回回答前缀，再继续预测。视觉信息在后续步骤仍可被读取，因此不同问题可以从同一张图中得到不同的文字解释。",
            "output": "回答词元序列，解码为可阅读文字"
          }
        ],
        "caption": "图中展示编码器加投影器的生成式视觉问答路线；视觉向量提供条件，回答词元构成输出。"
      },
      "figures": [
        {
          "id": "clip",
          "file": "clip.png",
          "sourceUrl": "https://arxiv.org/pdf/2103.00020v1",
          "paperTitle": "Learning Transferable Visual Models From Natural Language Supervision",
          "authors": "Alec Radford 等",
          "year": 2021,
          "figure": "Figure 1",
          "page": 2,
          "alt": "CLIP 原图：图像与文本分别编码，训练时提高相似度矩阵中匹配图文对的得分；预测时将图片与类别文本向量比较。",
          "reading": [
            "先看左边：图片和文字走两个编码器，分别得到图像向量 I 与文本向量 T。",
            "中间的方格是两两相似度：对角线对应原本配对的图文。训练让这些配对得分更高。",
            "再看右边：把类别写成句子并编码，与待识别图片比较相似度，得分最高的类别就是预测结果。"
          ],
          "guideIds": [
            "multimodal-alignment"
          ],
          "width": 1801,
          "height": 649,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/clip.png"
        },
        {
          "id": "blip2",
          "file": "blip2.png",
          "sourceUrl": "https://arxiv.org/pdf/2301.12597v3",
          "paperTitle": "BLIP-2: Bootstrapping Language-Image Pre-training with Frozen Image Encoders and Large Language Models",
          "authors": "Junnan Li、Dongxu Li、Silvio Savarese、Steven Hoi",
          "year": 2023,
          "figure": "Figure 3",
          "page": 4,
          "alt": "BLIP-2 第二阶段训练原图：冻结图像编码器提取图像特征，Q-Former 以可学习查询提取定长视觉表示，经全连接投影接入冻结语言模型；上下分别展示纯解码器和编码器—解码器结构。",
          "reading": [
            "从左向右：图像先经过 Image Encoder。蓝色模块上的雪花表示这些预训练权重在此阶段保持冻结。",
            "中间的 Learned Queries 经 Q-Former 提取视觉信息，再由 Fully Connected 投影到语言模型的输入维度，成为一组视觉提示。",
            "看右侧两行：上行把视觉提示交给纯解码器生成文字；下行把视觉提示和前缀文字交给编码器—解码器，预测后缀。训练重点是 Q-Former 和投影层。"
          ],
          "guideIds": [
            "multimodal-alignment"
          ],
          "context": "BLIP-2 原论文的第二阶段生成式预训练，展示视觉桥接模块怎样接入已有语言模型。",
          "width": 1801,
          "height": 550,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/blip2.png"
        },
        {
          "id": "llava",
          "file": "llava.png",
          "sourceUrl": "https://arxiv.org/pdf/2304.08485v2",
          "paperTitle": "Visual Instruction Tuning",
          "authors": "Haotian Liu、Chunyuan Li、Qingyang Wu、Yong Jae Lee",
          "year": 2023,
          "figure": "Figure 1",
          "page": 4,
          "alt": "LLaVA 原论文架构：图像 Xv 经视觉编码器得到 Zv，再用线性投影 W 得到视觉 token Hv；语言指令 Xq 对应文本 token Hq，两者共同进入语言模型并生成回答 Xa。",
          "reading": [
            "先看左下角：图片 Xv 经预训练视觉编码器提取特征 Zv，保留图像各区域的信息。",
            "沿投影 W 向上：原版 LLaVA 用线性层把图像特征转成语言模型能接收的视觉 token Hv。右侧的指令也变成文本 token Hq。",
            "两组 token 一起进入语言模型，模型结合图像与指令逐步生成回答。视觉指令微调让回答学会围绕用户提出的问题组织。"
          ],
          "guideIds": [
            "multimodal-alignment"
          ],
          "context": "2023 年 LLaVA 原论文的线性投影架构，用于理解视觉 token 与指令 token 的共同输入。",
          "width": 1801,
          "height": 605,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/llava.png"
        },
        {
          "id": "qwen3-vl",
          "file": "qwen3-vl.png",
          "sourceUrl": "https://arxiv.org/pdf/2511.21631v2",
          "paperTitle": "Qwen3-VL Technical Report",
          "authors": "Qwen Team",
          "year": 2025,
          "figure": "Figure 1",
          "page": 3,
          "alt": "Qwen3-VL 架构原图：原生分辨率图像和视频经视觉编码器变成可变长度 token；DeepStack 将视觉编码器不同层的特征注入语言模型前几层，视频帧与文字时间戳共同输入。",
          "reading": [
            "从底部看起：长图、小图和视频帧保持各自的空间结构，编码成数量不同的视觉 token，再与文字排成输入序列。",
            "看右侧 DeepStack：视觉编码器的三个层级特征经过各自的连接模块，分别加入语言模型前三层的隐藏状态，补充不同层级的视觉信息。",
            "再看 Video 1 上方：帧特征之间穿插文字形式的时间戳，帮助模型把画面和发生时间对应起来；顶部语言模型据此生成回答。"
          ],
          "guideIds": [
            "multimodal-alignment"
          ],
          "context": "2025 年 Qwen3-VL 技术报告的整体架构，重点展示 DeepStack 与视频时间对齐。",
          "width": 1801,
          "height": 1044,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/qwen3-vl.png"
        },
        {
          "id": "siglip2",
          "file": "siglip2.png",
          "sourceUrl": "https://arxiv.org/pdf/2502.14786v1",
          "paperTitle": "SigLIP 2: Multilingual Vision-Language Encoders with Improved Semantic Understanding, Localization, and Dense Features",
          "authors": "Michael Tschannen 等",
          "year": 2025,
          "figure": "Figure 1",
          "page": 2,
          "alt": "SigLIP2 训练机制原图：图像和文本编码器通过 sigmoid 损失对齐；图像特征同时支持描述与定位解码任务；EMA 图像教师提供自蒸馏与掩码预测目标。",
          "reading": [
            "先看紫色虚线框：图片和文字各自编码，用 Sigmoid loss 学习图文是否匹配，建立跨模态语义对应。",
            "看上方 AR Decoder：视觉特征通过交叉注意力供解码器使用，训练图片描述、区域描述和指代表达任务，增加细节与位置监督。",
            "看左侧 EMA 教师：它提供稳定的视觉目标，用于自蒸馏和掩码预测。图中的 20% 表示这组目标在最后 20% 的训练阶段启用。"
          ],
          "guideIds": [
            "multimodal-alignment"
          ],
          "context": "SigLIP2 原论文的联合训练方案，用于理解视觉编码器怎样同时获得语义与空间表征。",
          "width": 1801,
          "height": 1555,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/siglip2.png"
        }
      ],
      "diagrams": [
        {
          "id": "multimodal-alignment-visual-projection",
          "file": "multimodal-alignment-visual-projection.svg",
          "guideId": "multimodal-alignment",
          "sectionIndex": 0,
          "title": "视觉特征怎样接到语言模型的输入宽度",
          "caption": "图像先编码成局部特征，再映射到与文字相同的输入宽度。",
          "alt": "九个图像块产生视觉特征，投影器将特征维度从 dv 变换成语言输入维度 d。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/multimodal-alignment-visual-projection.svg"
        },
        {
          "id": "multimodal-alignment-clip-pairs",
          "file": "multimodal-alignment-clip-pairs.svg",
          "guideId": "multimodal-alignment",
          "sectionIndex": 1,
          "title": "图文对比学习提高正确配对的相似度",
          "caption": "同一批图文组成相似度矩阵，双向目标让正确配对在行与列中获得更高得分。",
          "alt": "三张图与三段文字构成三乘三相似度矩阵，对角线为训练中的正确配对。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/multimodal-alignment-clip-pairs.svg"
        }
      ],
      "readings": {
        "title": "八篇论文，看清视觉语言模型的不同路线",
        "intro": "先分清输出：CLIP 与 SigLIP 2 学习图文表示，BLIP-2、LLaVA 和 Qwen3-VL 把视觉信息交给语言模型；检索模型输出相关性，分割模型进一步输出像素区域。每篇下面都拆开输入、结构、训练和关键改进。",
        "overview": {
          "columns": [
            "论文",
            "主要问题",
            "视觉怎样接入",
            "关键学习信号"
          ],
          "rows": [
            [
              "CLIP",
              "图片与文字怎样比较",
              "两塔分别编码，投影到共享空间",
              "批次内双向配对"
            ],
            [
              "BLIP-2",
              "怎样复用冻结的骨干",
              "32 个查询压缩视觉特征，形成语言前缀",
              "先表示学习，再条件生成"
            ],
            [
              "LLaVA",
              "怎样围绕图片进行对话",
              "线性投影连接图块与语言输入",
              "图文预对齐与视觉指令"
            ],
            [
              "LLaVA-1.5",
              "细节与回答格式怎样共同改善",
              "两层投影，标准版 336px 图像输入",
              "问答、识字、区域与格式监督"
            ],
            [
              "Qwen3-VL",
              "细节怎样进入长时空上下文",
              "多层视觉注入、时空位置与文字时间戳",
              "分阶段全参数训练与后训练"
            ],
            [
              "SigLIP 2",
              "整图语义与局部信息怎样兼得",
              "双塔编码器，训练期增加局部监督",
              "图文配对、定位生成与视觉自监督"
            ],
            [
              "Qwen3-VL-Embedding / Reranker",
              "怎样检索并细分相关资料",
              "独立向量编码与逐对交叉编码",
              "对比学习、相关性监督与重排蒸馏"
            ],
            [
              "Qwen3-VL-Seg",
              "怎样从定位框得到像素区域",
              "框引导的轻量掩码解码器",
              "指向分割与多模态混合训练"
            ]
          ]
        },
        "lessons": [
          {
            "id": "clip",
            "title": "CLIP：怎样让图片与文字可以直接比较",
            "kicker": "2021 · 双塔对比学习",
            "figureId": "clip",
            "summary": "分别编码图像与文字，再用配对关系训练共同的语义空间；类别名称由此成为可更换的分类条件。",
            "sections": [
              {
                "title": "论文想解决什么问题",
                "paragraphs": [
                  "固定类别的图像分类器通常需要为新类别重新准备标签。CLIP 把网页中的图片和描述作为监督，让文字直接指定视觉概念。这样，识别任务可以通过更换类别描述来表达，模型需要学会的是跨越不同资料来源的图文对应关系。"
                ]
              },
              {
                "title": "图片与文字怎样汇合",
                "paragraphs": [
                  "图片进入视觉编码器，描述进入独立的文字编码器，两边分别得到一个向量。线性投影把向量变到同一维度，再归一化长度。一个批次有若干图文对，两两点积就形成方形相似度矩阵，每行与每列都包含一个已知的正确配对。",
                  "归一化把向量长度固定为 1，因此后面的点积不再奖励“向量更长”，而是在比较两个方向的夹角；语义相近的图像和文字需要在这个单位球面上靠近。"
                ],
                "equations": [
                  {
                    "latex": "v_i=f_\\theta(I_i),\\quad t_i=g_\\phi(T_i),\\quad \\hat v_i=\\frac{v_i}{\\|v_i\\|_2},\\quad \\hat t_i=\\frac{t_i}{\\|t_i\\|_2}\\in\\mathbb R^d",
                    "plain": "图像和文字分别编码，再归一化到同一个 d 维单位球面",
                    "terms": [
                      {
                        "symbol": "fθ / gφ",
                        "meaning": "图像编码器 / 文字编码器"
                      },
                      {
                        "symbol": "Iᵢ / Tᵢ",
                        "meaning": "第 i 个图像 / 文本输入"
                      },
                      {
                        "symbol": "v̂ᵢ / t̂ᵢ",
                        "meaning": "归一化后的图像 / 文本向量"
                      },
                      {
                        "symbol": "d",
                        "meaning": "共享表示维度"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"图像和文字分别编码，再归一化到同一个 d 维单位球面\"><mrow><msub><mi>v</mi><mi>i</mi></msub><mo>=</mo><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>I</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>t</mi><mi>i</mi></msub><mo>=</mo><msub><mi>g</mi><mi>ϕ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>T</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msub><mover accent=\"true\"><mi>v</mi><mo>^</mo></mover><mi>i</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>v</mi><mi>i</mi></msub></mrow><mrow><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>v</mi><mi>i</mi></msub><msub><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msub></mrow></mfrac><mo>,</mo><mspace width=\"1em\" /><msub><mover accent=\"true\"><mi>t</mi><mo>^</mo></mover><mi>i</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>t</mi><mi>i</mi></msub></mrow><mrow><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>t</mi><mi>i</mi></msub><msub><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msub></mrow></mfrac><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mi>d</mi></msup></mrow></math>",
                    "mathmlSource": "v_i=f_\\theta(I_i),\\quad t_i=g_\\phi(T_i),\\quad \\hat v_i=\\frac{v_i}{\\|v_i\\|_2},\\quad \\hat t_i=\\frac{t_i}{\\|t_i\\|_2}\\in\\mathbb R^d"
                  }
                ]
              },
              {
                "title": "哪些数据和参数参加训练",
                "paragraphs": [
                  "原论文从头训练两个编码器，使用4 亿组网络图文对。图像找文字、文字找图像各计算一次交叉熵，再平均更新两个编码器、投影层与温度参数。温度控制分数分布的尖锐程度，正确配对的相对得分提高时，损失随之下降。",
                  "每一行都像一次“给定图片找文字”的分类，每一列则是“给定文字找图片”的分类；对角线是正配对，其余位置是批内负样本。温度 τ 越小，softmax 对分数差异越敏感，梯度会更集中到难区分的负样本。"
                ],
                "equations": [
                  {
                    "latex": "s_{ij}=\\frac{\\hat v_i^\\top\\hat t_j}{\\tau},\\quad \\mathcal L=\\frac12\\left[-\\frac1N\\sum_i\\log\\frac{e^{s_{ii}}}{\\sum_j e^{s_{ij}}}-\\frac1N\\sum_i\\log\\frac{e^{s_{ii}}}{\\sum_j e^{s_{ji}}}\\right]",
                    "plain": "sᵢⱼ 是图像 i 与文字 j 的温度缩放相似度；损失是图→文和文→图交叉熵的平均",
                    "terms": [
                      {
                        "symbol": "sᵢⱼ",
                        "meaning": "批内第 i 张图像与第 j 段文字的 logit"
                      },
                      {
                        "symbol": "τ",
                        "meaning": "可学习温度，控制 softmax 的尖锐程度"
                      },
                      {
                        "symbol": "N",
                        "meaning": "批次中的图文配对数"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"sᵢⱼ 是图像 i 与文字 j 的温度缩放相似度；损失是图→文和文→图交叉熵的平均\"><mrow><msub><mi>s</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mfrac><mrow><msubsup><mover accent=\"true\"><mi>v</mi><mo>^</mo></mover><mi>i</mi><mo>⊤</mo></msubsup><msub><mover accent=\"true\"><mi>t</mi><mo>^</mo></mover><mi>j</mi></msub></mrow><mrow><mi>τ</mi></mrow></mfrac><mo>,</mo><mspace width=\"1em\" /><mi mathvariant=\"script\">L</mi><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo>−</mo><mfrac><mn>1</mn><mi>N</mi></mfrac><msub><mo>∑</mo><mi>i</mi></msub><mi>log</mi><mfrac><mrow><msup><mi>e</mi><mrow><msub><mi>s</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></mrow></msup></mrow><mrow><msub><mo>∑</mo><mi>j</mi></msub><msup><mi>e</mi><mrow><msub><mi>s</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub></mrow></msup></mrow></mfrac><mo>−</mo><mfrac><mn>1</mn><mi>N</mi></mfrac><msub><mo>∑</mo><mi>i</mi></msub><mi>log</mi><mfrac><mrow><msup><mi>e</mi><mrow><msub><mi>s</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></mrow></msup></mrow><mrow><msub><mo>∑</mo><mi>j</mi></msub><msup><mi>e</mi><mrow><msub><mi>s</mi><mrow><mi>j</mi><mi>i</mi></mrow></msub></mrow></msup></mrow></mfrac><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
                    "mathmlSource": "s_{ij}=\\frac{\\hat v_i^\\top\\hat t_j}{\\tau},\\quad \\mathcal L=\\frac12\\left[-\\frac1N\\sum_i\\log\\frac{e^{s_{ii}}}{\\sum_j e^{s_{ij}}}-\\frac1N\\sum_i\\log\\frac{e^{s_{ii}}}{\\sum_j e^{s_{ji}}}\\right]"
                  }
                ]
              },
              {
                "title": "为什么类别描述能充当分类器",
                "paragraphs": [
                  "推理时把候选类别写成完整描述，例如“这是一张叉车的照片”，再由文字编码器生成一组类别向量。图片与这些向量比较后选择最高分项。相对固定分类头，这使类别集合能够随任务变化；描述模板也会改变文字向量的位置。",
                  "这里的“分类器权重”其实就是类别文本向量：换一组提示词，就换了一组比较方向，不需要重新训练图像编码器。但提示词的措辞会改变文本向量，所以模板选择仍会影响零样本结果。"
                ],
                "equations": [
                  {
                    "latex": "p(y=k\\mid I)=\\frac{\\exp(\\hat v^\\top\\hat t_k/\\tau)}{\\sum_{c=1}^{K}\\exp(\\hat v^\\top\\hat t_c/\\tau)}",
                    "plain": "把 K 个类别写成文本提示后，用图像与每个类别文本的相似度做 softmax",
                    "terms": [
                      {
                        "symbol": "tₖ",
                        "meaning": "第 k 个类别提示的文字向量"
                      },
                      {
                        "symbol": "K",
                        "meaning": "候选类别数量"
                      },
                      {
                        "symbol": "p(y=k|I)",
                        "meaning": "图像 I 属于类别 k 的零样本概率"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"把 K 个类别写成文本提示后，用图像与每个类别文本的相似度做 softmax\"><mrow><mi>p</mi><mo stretchy=\"false\">(</mo><mi>y</mi><mo>=</mo><mi>k</mi><mo>∣</mo><mi>I</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mfrac><mrow><mi>exp</mi><mo stretchy=\"false\">(</mo><msup><mover accent=\"true\"><mi>v</mi><mo>^</mo></mover><mo>⊤</mo></msup><msub><mover accent=\"true\"><mi>t</mi><mo>^</mo></mover><mi>k</mi></msub><mo>/</mo><mi>τ</mi><mo stretchy=\"false\">)</mo></mrow><mrow><msubsup><mo>∑</mo><mrow><mi>c</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>K</mi></mrow></msubsup><mi>exp</mi><mo stretchy=\"false\">(</mo><msup><mover accent=\"true\"><mi>v</mi><mo>^</mo></mover><mo>⊤</mo></msup><msub><mover accent=\"true\"><mi>t</mi><mo>^</mo></mover><mi>c</mi></msub><mo>/</mo><mi>τ</mi><mo stretchy=\"false\">)</mo></mrow></mfrac></mrow></math>",
                    "mathmlSource": "p(y=k\\mid I)=\\frac{\\exp(\\hat v^\\top\\hat t_k/\\tau)}{\\sum_{c=1}^{K}\\exp(\\hat v^\\top\\hat t_c/\\tau)}"
                  }
                ]
              },
              {
                "title": "实验里应该比较什么",
                "paragraphs": [
                  "先区分零样本分类与线性探测：前者直接使用类别描述，后者固定视觉特征后用标注训练一个分类器。再观察不同任务和分布变化下的结果，并核对提示模板与模板集成设置，才能看出提升来自视觉表示、文字定义还是额外的监督。",
                  "对一行 softmax 交叉熵，logit 的导数可以写成 pᵢⱼ−1[j=i]：正确配对的梯度推动 sᵢᵢ 上升，竞争配对被压低，而且当前概率越高的错误负样本更新越大。这就是“难负样本”会主导学习的数学原因。"
                ]
              }
            ],
            "takeaway": "CLIP 的关键接口是共享向量空间；它输出匹配分数，可进一步服务检索、分类或视觉编码。",
            "sources": [
              {
                "title": "CLIP 原论文：方法与训练",
                "url": "https://proceedings.mlr.press/v139/radford21a/radford21a.pdf#page=2",
                "focus": "§2.1–2.2；Figure 1、Figure 3：4 亿图文对、双塔投影与对称交叉熵。"
              },
              {
                "title": "CLIP 原论文：迁移与评估",
                "url": "https://proceedings.mlr.press/v139/radford21a/radford21a.pdf#page=4",
                "focus": "§2.5 及 §3：类别文本、零样本迁移、线性探测与提示模板。"
              }
            ]
          },
          {
            "id": "blip2",
            "title": "BLIP-2：冻结两个骨干，怎样训练视觉接口",
            "kicker": "2023 · 查询压缩与两阶段预训练",
            "figureId": "blip2",
            "summary": "用可训练查询从视觉特征中提取固定数量的信息，再将这些表示接到冻结的语言模型。",
            "sections": [
              {
                "title": "为什么需要单独训练接口",
                "paragraphs": [
                  "已有视觉模型善于提取图像特征，已有语言模型善于生成文字；两套表示最初服务不同目标。BLIP-2 在预训练中冻结这两个骨干，把学习集中在连接它们的查询模块上，从而利用现成能力，并控制需要更新的参数规模。"
                ]
              },
              {
                "title": "32 个查询怎样读取图片",
                "paragraphs": [
                  "Q-Former 中的查询是可训练向量。它们通过交叉注意力读取图像编码器输出，再相互交换信息。论文使用32 个查询，输出固定为32 行表示；经过线性映射后，这些行作为视觉前缀进入语言模型，压缩了需要传递的视觉序列。"
                ]
              },
              {
                "title": "两阶段分别教会接口什么",
                "paragraphs": [
                  "第一阶段连接冻结视觉编码器，同时学习图文对比、配对判断与根据图片生成文字。三种目标分别要求找到对应描述、辨认细节匹配并保留可用于表达的信息；查询与文字之间的注意力掩码随目标变化，控制各自能读取哪些内容。",
                  "第二阶段接入冻结语言模型，让它依据视觉前缀生成文本。生成误差经过语言模型传回查询模块与映射层，更新接口参数。先学会提取与文字相关的内容，再适应语言模型的输入空间，构成这套方法相对直接接入的核心变化。"
                ]
              },
              {
                "title": "训练资料怎样形成监督",
                "paragraphs": [
                  "论文使用约1.29 亿张图片，混合人工标注图文与网络图片。网络图片还经过自动描述生成和筛选，训练时从保留的描述中抽取目标。因此，查询模块看到的是图文对应监督，描述的准确性和细节会影响它保留下来的视觉信息。"
                ]
              },
              {
                "title": "怎样读懂冻结策略的实验",
                "paragraphs": [
                  "图五比较有无第一阶段表示学习的模型，沿训练步数观察零样本问答表现，能检验先学接口是否帮助后续生成。阅读下游实验时再核对更新范围：论文的描述生成和问答微调会更新视觉编码器与查询模块，同时保持语言模型冻结。"
                ]
              }
            ],
            "takeaway": "BLIP-2 将“读出有用视觉信息”与“接入语言模型”分成两阶段，固定查询数构成明确的信息压缩接口。",
            "sources": [
              {
                "title": "BLIP-2 原论文：查询与两阶段结构",
                "url": "https://proceedings.mlr.press/v202/li23q/li23q.pdf#page=3",
                "focus": "§3.1–3.3；Figures 2、3：32 个查询、三种掩码和视觉前缀。"
              },
              {
                "title": "BLIP-2 原论文：数据与下游更新范围",
                "url": "https://proceedings.mlr.press/v202/li23q/li23q.pdf#page=4",
                "focus": "§3.4 的 129M 图片及描述筛选；Figure 5、§4.2–4.3 的消融与微调策略。"
              }
            ]
          },
          {
            "id": "llava",
            "title": "LLaVA：一层投影怎样学会视觉对话",
            "kicker": "2023 · 线性接口与视觉指令",
            "figureId": "llava",
            "summary": "把图像局部特征映射成语言模型可读的向量，再用多轮视觉指令训练回答行为。",
            "sections": [
              {
                "title": "从图片描述走向按问题回答",
                "paragraphs": [
                  "图片描述数据教模型概括一张图，视觉对话还要求它根据问题选择信息、解释关系并保持多轮上下文。LLaVA 围绕这个变化构造对话、详细描述和复杂推理三类监督，研究指令数据怎样把视觉特征转成可交互的回答能力。"
                ]
              },
              {
                "title": "图像怎样进入语言模型",
                "paragraphs": [
                  "图片先经过 CLIP 视觉编码器，得到按图块排列的特征。一个线性投影逐行调整特征维度，再把视觉向量与问题词向量放入 Vicuna 语言模型。回答位置通过注意力读取图像与对话历史，随后按下一词预测逐步生成回复。",
                  "投影器改变的是坐标系和通道宽度，不是图像块的数量；Hᵥ 仍是连续向量，直接作为语言模型的输入，不是先查词表得到的离散单词。",
                  "在回答位置，注意力可以读取视觉 token、问题和已经生成的回答；因果掩码会挡住未来回答。这样同一张图片可以在不同问题下被读取出不同的相关信息。"
                ],
                "equations": [
                  {
                    "latex": "Z_v=E_{\\rm CLIP}(X_v)\\in\\mathbb R^{n\\times d_v},\\quad H_v=Z_vW+b\\in\\mathbb R^{n\\times d_\\ell}",
                    "plain": "CLIP 输出 n×dᵥ 的视觉特征，线性投影后得到 n×dₗ 的视觉 token",
                    "terms": [
                      {
                        "symbol": "Xᵥ",
                        "meaning": "输入图像"
                      },
                      {
                        "symbol": "Zᵥ",
                        "meaning": "视觉编码器输出的 n 个局部特征"
                      },
                      {
                        "symbol": "W,b",
                        "meaning": "把视觉维度映射到语言输入维度的投影参数"
                      },
                      {
                        "symbol": "n,dᵥ,dₗ",
                        "meaning": "视觉 token 数、视觉维度、语言模型输入维度"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"CLIP 输出 n×dᵥ 的视觉特征，线性投影后得到 n×dₗ 的视觉 token\"><mrow><msub><mi>Z</mi><mi>v</mi></msub><mo>=</mo><msub><mi>E</mi><mrow><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">I</mi><mi mathvariant=\"normal\">P</mi></mrow></msub><mo stretchy=\"false\">(</mo><msub><mi>X</mi><mi>v</mi></msub><mo stretchy=\"false\">)</mo><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mrow><mi>n</mi><mo>×</mo><msub><mi>d</mi><mi>v</mi></msub></mrow></msup><mo>,</mo><mspace width=\"1em\" /><msub><mi>H</mi><mi>v</mi></msub><mo>=</mo><msub><mi>Z</mi><mi>v</mi></msub><mi>W</mi><mo>+</mo><mi>b</mi><mo>∈</mo><msup><mi mathvariant=\"double-struck\">R</mi><mrow><mi>n</mi><mo>×</mo><msub><mi>d</mi><mi>ℓ</mi></msub></mrow></msup></mrow></math>",
                    "mathmlSource": "Z_v=E_{\\rm CLIP}(X_v)\\in\\mathbb R^{n\\times d_v},\\quad H_v=Z_vW+b\\in\\mathbb R^{n\\times d_\\ell}"
                  },
                  {
                    "latex": "H=[H_v;H_q;H_a],\\qquad H_{a,t}\\leftarrow\\operatorname{Attn}(H_v,H_q,H_{a,<t})",
                    "plain": "视觉 token、问题 token、已生成回答 token 按顺序组成因果序列",
                    "terms": [
                      {
                        "symbol": "Hᵥ / Hq / Ha",
                        "meaning": "视觉、问题、回答的连续 token 序列"
                      },
                      {
                        "symbol": "Hₐ,<t",
                        "meaning": "第 t 个回答 token 之前已经生成的内容"
                      },
                      {
                        "symbol": "Attn",
                        "meaning": "带因果可见性限制的语言模型注意力"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"视觉 token、问题 token、已生成回答 token 按顺序组成因果序列\"><mrow><mi>H</mi><mo>=</mo><mo stretchy=\"false\">[</mo><msub><mi>H</mi><mi>v</mi></msub><mi>;</mi><msub><mi>H</mi><mi>q</mi></msub><mi>;</mi><msub><mi>H</mi><mi>a</mi></msub><mo stretchy=\"false\">]</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>H</mi><mrow><mi>a</mi><mo>,</mo><mi>t</mi></mrow></msub><mo>←</mo><mo>Attn</mo><mo stretchy=\"false\">(</mo><msub><mi>H</mi><mi>v</mi></msub><mo>,</mo><msub><mi>H</mi><mi>q</mi></msub><mo>,</mo><msub><mi>H</mi><mrow><mi>a</mi><mo>,</mo><mo>&lt;</mo><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mrow></math>",
                    "mathmlSource": "H=[H_v;H_q;H_a],\\qquad H_{a,t}\\leftarrow\\operatorname{Attn}(H_v,H_q,H_{a,<t})"
                  }
                ]
              },
              {
                "title": "两阶段更新了哪些模块",
                "paragraphs": [
                  "第一阶段使用从图文数据中筛选出的约59.5 万对样本，冻结视觉编码器和语言模型，只训练投影层。第二阶段保持视觉编码器冻结，同时更新投影层与语言模型，使视觉接口和回答行为共同适应约15.8 万条视觉指令。",
                  "视觉 token 是条件输入，不是词表里的监督目标；掩码 mₜ 让损失只评估回答位置，避免模型因为复制问题提示而获得奖励。语言模型必须利用视觉条件来降低回答 token 的负对数似然。",
                  "第一阶段先让投影器把视觉表示变成语言模型“读得懂”的连续输入，第二阶段再让投影器和语言模型共同学习如何按问题使用这些输入；视觉编码器保持冻结，避免破坏已经学到的通用视觉表示。"
                ],
                "equations": [
                  {
                    "latex": "\\mathcal L_{\\rm ans}=-\\frac{\\sum_{t=1}^{L}m_t\\log p_\\theta(a_t\\mid X_v,q,a_{<t})}{\\sum_{t=1}^{L}m_t}",
                    "plain": "只在回答 token 的掩码位置上平均负对数似然",
                    "terms": [
                      {
                        "symbol": "aₜ",
                        "meaning": "回答中的第 t 个 token"
                      },
                      {
                        "symbol": "mₜ",
                        "meaning": "损失掩码；回答位置为 1，图像/问题提示位置为 0"
                      },
                      {
                        "symbol": "L",
                        "meaning": "拼接序列中的 token 数"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"只在回答 token 的掩码位置上平均负对数似然\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">n</mi><mi mathvariant=\"normal\">s</mi></mrow></msub><mo>=</mo><mo>−</mo><mfrac><mrow><msubsup><mo>∑</mo><mrow><mi>t</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>L</mi></mrow></msubsup><msub><mi>m</mi><mi>t</mi></msub><mi>log</mi><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo>∣</mo><msub><mi>X</mi><mi>v</mi></msub><mo>,</mo><mi>q</mi><mo>,</mo><msub><mi>a</mi><mrow><mo>&lt;</mo><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mrow><mrow><msubsup><mo>∑</mo><mrow><mi>t</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>L</mi></mrow></msubsup><msub><mi>m</mi><mi>t</mi></msub></mrow></mfrac></mrow></math>",
                    "mathmlSource": "\\mathcal L_{\\rm ans}=-\\frac{\\sum_{t=1}^{L}m_t\\log p_\\theta(a_t\\mid X_v,q,a_{<t})}{\\sum_{t=1}^{L}m_t}"
                  },
                  {
                    "latex": "\\mathrm{Stage\\ 1:}\\quad\\min_W\\mathcal L_{\\rm cap}(W;E_{\\rm CLIP},\\theta_{\\rm LM}\\ \\mathrm{frozen}),\\qquad \\mathrm{Stage\\ 2:}\\quad\\min_{W,\\theta_{\\rm LM}}\\mathcal L_{\\rm ans}(W,\\theta_{\\rm LM};E_{\\rm CLIP}\\ \\mathrm{frozen})",
                    "plain": "第一阶段只学视觉接口，第二阶段在冻结视觉编码器的前提下共同调整投影器和语言模型",
                    "terms": [
                      {
                        "symbol": "W",
                        "meaning": "视觉到语言的投影参数"
                      },
                      {
                        "symbol": "θLM",
                        "meaning": "语言模型参数"
                      },
                      {
                        "symbol": "ECLIP",
                        "meaning": "冻结的视觉编码器"
                      },
                      {
                        "symbol": "Lcap / Lans",
                        "meaning": "图像描述接口对齐损失 / 视觉指令回答损失"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"第一阶段只学视觉接口，第二阶段在冻结视觉编码器的前提下共同调整投影器和语言模型\"><mrow><mrow><mi mathvariant=\"normal\">S</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">e</mi><mtext> </mtext><mn>1</mn><mi mathvariant=\"normal\">:</mi></mrow><mspace width=\"1em\" /><msub><mo>min</mo><mi>W</mi></msub><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">p</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>W</mi><mi>;</mi><msub><mi>E</mi><mrow><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">I</mi><mi mathvariant=\"normal\">P</mi></mrow></msub><mo>,</mo><msub><mi>θ</mi><mrow><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">M</mi></mrow></msub><mtext> </mtext><mrow><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">z</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">n</mi></mrow><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><mrow><mi mathvariant=\"normal\">S</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">e</mi><mtext> </mtext><mn>2</mn><mi mathvariant=\"normal\">:</mi></mrow><mspace width=\"1em\" /><msub><mo>min</mo><mrow><mi>W</mi><mo>,</mo><msub><mi>θ</mi><mrow><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">M</mi></mrow></msub></mrow></msub><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">n</mi><mi mathvariant=\"normal\">s</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>W</mi><mo>,</mo><msub><mi>θ</mi><mrow><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">M</mi></mrow></msub><mi>;</mi><msub><mi>E</mi><mrow><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">I</mi><mi mathvariant=\"normal\">P</mi></mrow></msub><mtext> </mtext><mrow><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">z</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">n</mi></mrow><mo stretchy=\"false\">)</mo></mrow></math>",
                    "mathmlSource": "\\mathrm{Stage\\ 1:}\\quad\\min_W\\mathcal L_{\\rm cap}(W;E_{\\rm CLIP},\\theta_{\\rm LM}\\ \\mathrm{frozen}),\\qquad \\mathrm{Stage\\ 2:}\\quad\\min_{W,\\theta_{\\rm LM}}\\mathcal L_{\\rm ans}(W,\\theta_{\\rm LM};E_{\\rm CLIP}\\ \\mathrm{frozen})"
                  }
                ]
              },
              {
                "title": "视觉指令数据怎样生成",
                "paragraphs": [
                  "论文让文字版 GPT-4 接收图片的已有描述、物体名称和边界框，再据此生成问题与答案。边界框把位置关系变成文字教师可处理的结构。训练学生时则使用真实图片与这些问答，让生成目标推动语言模型学习读取视觉向量。",
                  "训练信号必须迫使回答依赖图像，否则语言模型可能只凭问题措辞和语言先验降低损失。边界框与描述为文字教师提供结构化证据，学生阶段则用真实图片加生成的指令—回答对，学习把视觉证据接到具体回答上。"
                ]
              },
              {
                "title": "实验怎样区分理解与表达",
                "paragraphs": [
                  "视觉聊天实验需要同时查看回答覆盖了哪些图像事实、是否按指令组织内容，以及评审模型如何评分。再结合科学问答中的组件消融，比较预对齐、视觉特征层和指令训练的作用，理解数据与接口分别贡献了哪些能力变化。"
                ]
              }
            ],
            "takeaway": "LLaVA 把结构简化到线性投影，将实验重心放在视觉指令的构造方式和语言模型的更新上。",
            "sources": [
              {
                "title": "LLaVA 原论文：数据、结构与两阶段训练",
                "url": "https://arxiv.org/html/2304.08485v2",
                "focus": "§3；§4.1–4.2；Table 1、Figure 1：文字教师输入、线性投影及参数更新范围。"
              },
              {
                "title": "LLaVA 官方项目：数据组成与视觉聊天评估",
                "url": "https://llava-vl.github.io/",
                "focus": "Multimodal Instruction-Following Data；LLaVA 架构；Performance：158K 三类指令与聊天评审设置。"
              }
            ]
          },
          {
            "id": "llava15",
            "title": "LLaVA-1.5：接口、分辨率和数据怎样共同改进",
            "kicker": "2023 · 受控改动与训练配方",
            "summary": "保留视觉编码器接语言模型的结构，通过两层投影、更高分辨率和多种问答数据改善细节理解与输出格式。",
            "sections": [
              {
                "title": "为什么会聊天还需要补训练数据",
                "paragraphs": [
                  "开放式视觉对话常要求长回答，传统视觉问答却可能要求一个词或一个选项。论文把回答格式写进指令，让同一模型根据要求切换输出长度；同时逐项增加任务数据，检验自然对话与标准问答能否在同一套训练中共同改善。"
                ]
              },
              {
                "title": "结构与图像输入改变在哪里",
                "paragraphs": [
                  "连接器由单层线性映射换成两层带非线性的感知机，提高视觉特征转换的表达能力。标准版本把图像分辨率提高到336 像素；按 14 像素图块计算，视觉位置从256 个增至 576 个，为细节保留更多输入位置。"
                ]
              },
              {
                "title": "两阶段如何使用新的数据组合",
                "paragraphs": [
                  "预对齐阶段用约55.8 万组图文对更新连接器；指令阶段用约66.5 万条数据更新连接器与语言模型，视觉编码器保持冻结。组合包含通用视觉指令、短答问答、文字识别、区域理解与纯文字对话，使不同输出要求共同参与学习。"
                ]
              },
              {
                "title": "这些变化怎样影响实际回答",
                "paragraphs": [
                  "文字识别数据要求读清局部字符，区域问答要求定位指定内容，格式指令要求遵守答案形式。更高分辨率增加可读取的视觉细节，两层投影帮助语言模型使用这些特征。文中的高分辨率分块方案属于单独的扩展，可进一步增加局部输入。"
                ]
              },
              {
                "title": "为什么表二比总分更值得细看",
                "paragraphs": [
                  "表二按顺序加入问答数据、格式提示、连接器和分辨率，展示每次改变后的结果。阅读时对照短答问答、格式遵循和开放对话三类指标，再核对训练数据是否包含对应任务；这样能把改动与实际改善的行为联系起来。"
                ]
              }
            ],
            "takeaway": "LLaVA-1.5 展示了一种可分析的改进方式：把输入细节、视觉映射和回答监督逐项调整，再观察对应任务。",
            "sources": [
              {
                "title": "LLaVA-1.5 原论文：训练配方与逐项变化",
                "url": "https://arxiv.org/pdf/2310.03744#page=3",
                "focus": "§3.2–3.3；Table 2：格式提示、两层 MLP、任务数据与 336px 输入。"
              },
              {
                "title": "LLaVA-1.5 原论文：标准版与高分辨率扩展",
                "url": "https://arxiv.org/pdf/2310.03744#page=4",
                "focus": "§3.4、Figure 2；Table 3 的 558K/665K 数据量；Appendix A 的训练设置。"
              },
              {
                "title": "LLaVA 官方训练说明",
                "url": "https://github.com/haotian-liu/LLaVA#train",
                "focus": "Train：两个训练阶段、冻结视觉编码器、558K 对齐数据及 665K 指令组合。"
              }
            ]
          },
          {
            "id": "qwen3-vl",
            "title": "Qwen3-VL：视觉信息怎样跨层进入长上下文",
            "kicker": "2025 · 多层视觉融合与时空位置",
            "figureId": "qwen3-vl",
            "summary": "通过多层视觉特征注入、均衡的时空位置编码与文字时间戳，处理细节密集的图片、文档和长视频。",
            "sections": [
              {
                "title": "长上下文提出什么新问题",
                "paragraphs": [
                  "长文档和长视频同时包含局部细节、跨页关系与事件先后。Qwen3-VL 把研究问题放在视觉信息如何持续供语言模型使用，以及时间位置如何在较长序列中保持清楚。这也要求训练过程同时照顾文字任务与多模态任务的学习需求。"
                ]
              },
              {
                "title": "视觉信息怎样进入多个网络层",
                "paragraphs": [
                  "视觉编码器从 SigLIP 2 初始化并继续训练，合并器把相邻四个视觉特征压成一个语言宽度的向量。DeepStack 另取三个深度的视觉特征，经专用合并器后加入语言模型前三层对应状态，让不同层次的信息参与计算，保持原有序列长度。"
                ]
              },
              {
                "title": "位置编码与时间戳分别做什么",
                "paragraphs": [
                  "交错式多模态旋转位置编码，把时间、水平和垂直坐标分散安排到不同频率通道，平衡三条轴的表示范围。视频块前再加入“几秒”这样的文字时间戳，让模型直接读取实际时刻；这是相对前代绝对时间位置绑定方式的关键调整。"
                ]
              },
              {
                "title": "哪些训练阶段打开哪些参数",
                "paragraphs": [
                  "预对齐阶段只更新合并器，使用图片描述、视觉知识与文字识别资料。随后开放全部模块，混合纯文字、交错图文、定位、视频与文档数据，逐步延长训练上下文。后训练再通过示范回答、教师蒸馏和强化学习调整指令与推理能力。"
                ]
              },
              {
                "title": "怎样从实验验证跨层融合的作用",
                "paragraphs": [
                  "表 9固定内部语言骨干和两千亿预训练词元预算，比较加入跨层视觉信息前后的结果，重点观察文档、图表和细节问答。长视频实验则以每秒一帧采样，并调整分辨率保持视觉词元预算；这个设置有助于理解长度与细节之间的取舍。"
                ]
              }
            ],
            "takeaway": "这篇报告把视觉接入从单一入口扩展为跨层供给，同时分别处理空间位置、时间顺序和实际时间。",
            "sources": [
              {
                "title": "Qwen3-VL 技术报告：三项结构变化",
                "url": "https://arxiv.org/html/2511.21631v1",
                "focus": "Figure 1；§2.1–2.3：Interleaved MRoPE、前三层 DeepStack 注入、文字时间戳。"
              },
              {
                "title": "Qwen3-VL 技术报告：训练与受控实验",
                "url": "https://arxiv.org/html/2511.21631v1",
                "focus": "Table 1、§3–4；§5.12.2 Table 9 的 200B 词元消融；§5.12.3 Figure 3 的视频采样与预算。"
              }
            ]
          },
          {
            "id": "siglip2",
            "title": "SigLIP 2：让视觉编码器同时保留语义与局部结构",
            "kicker": "2025 · 定位监督、自监督与分辨率适配",
            "figureId": "siglip2",
            "summary": "在图文匹配目标上加入区域监督和视觉自监督，再提供固定分辨率与可变长宽比两类编码器配方。",
            "sections": [
              {
                "title": "整图语义为什么需要补充局部监督",
                "paragraphs": [
                  "图文检索把整张图压成一个表示，分割、深度和文字识别却需要每个局部位置保留信息。SigLIP 2 同时优化整图匹配与局部特征，使视觉编码器既能判断描述是否对应图片，也能为后续视觉语言模型提供更细致的区域表示。"
                ]
              },
              {
                "title": "匹配与定位通过什么结构学习",
                "paragraphs": [
                  "双塔编码器对每个图文配对进行是否匹配的二分类。视觉分支还接一个训练用解码器，读取尚未汇总的图块特征，学习整图描述、根据区域描述预测边界框，以及根据边界框描述区域。定位监督由此直接作用于视觉特征。"
                ]
              },
              {
                "title": "资料和更新范围怎样安排",
                "paragraphs": [
                  "训练采用多语言网络图文，抽样时，英文网页来源约占 90%，其余为其他语言。图文编码器与训练用解码器共同更新，区域描述和边界框由自动标注流程构造。最终发布的主体是编码器，训练期的生成任务帮助它形成可复用的视觉表示。"
                ]
              },
              {
                "title": "自蒸馏怎样让局部特征更完整",
                "paragraphs": [
                  "固定分辨率配方在训练后段加入教师与学生：教师读取完整图片，学生读取局部视图，学习保持语义一致；另一项任务遮住学生的一半图块，预测教师在对应位置的特征。教师参数由学生参数的滑动平均更新，目标来自图片本身。"
                ]
              },
              {
                "title": "多分辨率版本怎样保留画面比例",
                "paragraphs": [
                  "论文提供固定分辨率权重，也提供保持原始长宽比的可变分辨率版本。后者按目标图块数缩放图片，调整位置表示并屏蔽补齐位置；训练在多个序列长度间切换。这条分支采用图文与定位生成目标；自蒸馏和遮挡预测用于前述固定分辨率配方。"
                ]
              },
              {
                "title": "实验应该覆盖哪些类型的能力",
                "paragraphs": [
                  "先看图文检索与分类，再看区域定位、分割、深度以及接入语言模型后的问答，比较整图语义和局部特征的变化。分辨率实验还要固定模型规模、对照输入词元数与图像长宽比，才能理解细节收益与视觉计算量的关系。"
                ]
              }
            ],
            "takeaway": "SigLIP 2 的重点是把视觉表示训练得更全面；定位、自监督与分辨率适配分别改善不同的信息保留方式。",
            "sources": [
              {
                "title": "SigLIP 2 原论文：目标、数据与自监督",
                "url": "https://arxiv.org/html/2502.14786v1",
                "focus": "Figure 1；§2.1–2.3：双塔、LocCa 三任务、教师滑动平均及遮挡特征预测。"
              },
              {
                "title": "SigLIP 2 原论文：分辨率分支与评估",
                "url": "https://arxiv.org/html/2502.14786v1",
                "focus": "§2.4.1–2.4.2、Figure 3：固定分辨率与 NaFlex；§3.2–3.4：语言模型接入、密集预测与定位。"
              },
              {
                "title": "SigLIP 2 官方模型说明",
                "url": "https://github.com/google-research/big_vision/blob/main/big_vision/configs/proj/image_text/README_siglip2.md",
                "focus": "官方固定分辨率与 NaFlex 检查点、推理及输入处理配置。"
              }
            ]
          },
          {
            "id": "qwen3-vl-retrieval",
            "title": "Qwen3-VL-Embedding 与 Reranker：先召回，再判断相关性",
            "kicker": "2026 · 多模态检索与重排",
            "summary": "同一类视觉语言骨干分别学习可预先建索引的向量，以及逐对读取查询与文档的相关性评分。",
            "sections": [
              {
                "title": "为什么检索先把资料变成向量",
                "paragraphs": [
                  "嵌入模型分别读取查询和资料，输入可以含文字、图片或视频，再取末尾附加标记的隐藏状态作为表示。资料向量能够预先存入索引，查询到来后用余弦相似度寻找候选。这把大规模搜索转成向量比较，计算量主要花在有限的编码与检索上。"
                ]
              },
              {
                "title": "重排为什么要把两边放在一起",
                "paragraphs": [
                  "重排模型将指令、查询和候选资料放入同一上下文，计算肯定与否定词元的分数差，得到相关性评分。这样可以逐对读取细节、检查限定条件。两个模块因此有不同分工：向量索引迅速缩小范围，交叉编码在候选集合内进行细致判断。"
                ]
              },
              {
                "title": "训练怎样把精细判断传回向量",
                "paragraphs": [
                  "论文采用低秩适配训练，先用合成多模态数据做对比学习，再用高质量任务数据训练嵌入与重排模型，最后把重排器的候选评分分布蒸馏给嵌入模型。阅读实验时分别观察候选召回与候选内排序，并核对视觉输入预算、向量维度和存储精度。"
                ]
              }
            ],
            "takeaway": "检索向量支持预计算；交叉编码评分利用查询与资料的共同上下文；蒸馏把后者的判断信号用于训练前者。",
            "sources": [
              {
                "title": "原论文：嵌入与重排结构",
                "url": "https://arxiv.org/pdf/2601.04720#page=4",
                "focus": "§2 Model、Figure 2：末尾 PAD 表示、双编码检索、交叉编码与 yes/no 评分；§5.2 Equation 5。"
              },
              {
                "title": "原论文：训练与实验设置",
                "url": "https://arxiv.org/pdf/2601.04720#page=7",
                "focus": "Figure 5、§4.1–4.2：三阶段训练、LoRA；§5.1 Equation 3：候选分布蒸馏；§7：维度、精度与输入预算。"
              }
            ]
          },
          {
            "id": "qwen3-vl-seg",
            "title": "Qwen3-VL-Seg：把定位框变成像素掩码",
            "kicker": "2026 · 语言指向的像素分割",
            "summary": "用视觉语言模型预测的框和语义表示引导轻量解码器，逐步恢复对象的像素区域。",
            "sections": [
              {
                "title": "定位框怎样成为分割的起点",
                "paragraphs": [
                  "边界框指明目标所在区域，像素掩码则标出每个位置是否属于目标。模型先理解描述并输出定位框，再将框的几何信息与文本条件下的掩码标记表示结合，形成对象查询。查询读取多尺度视觉特征，让语义选择与空间位置共同约束分割。"
                ]
              },
              {
                "title": "轻量解码器怎样恢复细边界",
                "paragraphs": [
                  "解码器把定位框转换成柔和的空间权重，对浅层图像特征加权，再与上采样的视觉特征融合，保留目标附近的纹理与轮廓。首轮掩码还会用于汇总目标像素信息，并反馈给对象查询，再进行第二轮预测，逐步细化对象区域。"
                ]
              },
              {
                "title": "训练与消融分别检验什么",
                "paragraphs": [
                  "训练混合公开指向分割数据与从已有掩码构造的类别、描述监督。第一阶段更新语言低秩适配器、视觉编码器和掩码解码器；第二阶段冻结视觉，微调语言模型与解码器。表 5逐项移除多尺度特征或浅层图像分支，可观察不同组件对高重合度掩码的作用。"
                ]
              }
            ],
            "takeaway": "框提供对象位置先验，视觉与像素特征提供边界细节；两轮预测让初步掩码反过来指导查询。",
            "sources": [
              {
                "title": "原论文：框引导的掩码解码",
                "url": "https://arxiv.org/html/2605.07141v1",
                "focus": "Figures 1–2；§3.2.1–3.2.4：多尺度记忆、空间语义查询、软门控像素融合与两轮掩码预测。"
              },
              {
                "title": "原论文：训练范围与组件消融",
                "url": "https://arxiv.org/html/2605.07141v1",
                "focus": "§4.1 的 SA1B-ORS 类别与描述子集；§5.1 两阶段参数更新；§6.7 Table 5 的架构消融。"
              }
            ]
          }
        ]
      }
    }
  },
  {
    "id": "multimodal-video",
    "category": "llm",
    "title": "视频理解与时间建模",
    "subtitle": "把视频变成带时间信息的视觉序列，理解动作顺序、持续时间与事件发生的位置。",
    "lead": "把视频变成带时间信息的视觉序列，理解动作顺序、持续时间与事件发生的位置。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "Qwen2-VL · 原论文",
        "url": "https://arxiv.org/html/2409.12191v1",
        "focus": "第 2 节、图 2：图像与视频编码、视觉特征合并和时间/高度/宽度位置编码。"
      },
      {
        "title": "Qwen2.5-VL · 原论文",
        "url": "https://arxiv.org/html/2502.13923v1",
        "focus": "第 2.1.2–2.1.3 节：动态帧率，以及与真实时间对齐的位置编码。"
      }
    ],
    "resourceIds": [
      "cs224n"
    ],
    "knowledge": {
      "id": "multimodal-video",
      "category": "llm",
      "direction": "multimodal-understanding",
      "title": "视频理解与时间建模",
      "summary": "把视频变成带时间信息的视觉序列，理解动作顺序、持续时间与事件发生的位置。",
      "essentials": [
        {
          "title": "视频怎样变成模型能读取的数据？",
          "text": "先取帧，再提取每帧的视觉特征，最后组成一条序列。",
          "plain": [
            "视频包含很多画面。模型先按一定间隔取帧，再把每帧切成小块，让视觉编码器提取物体、文字和局部结构。每个视觉块最终变成一个向量。",
            "帧数决定时间上看得多细，每帧的块数决定空间上看得多细。增加两者都会让输入序列变长。因此要围绕任务分配预算：辨认小字重视分辨率，追踪快动作重视取帧频率。"
          ],
          "paragraphs": [
            "一种常见管线把采样后的每帧交给视觉编码器，再通过特征合并模块减少视觉位置数，最后把视觉向量与问题文本一起交给语言模型。Qwen2-VL 用相邻时刻与空间局部块组织视频输入，使图像和视频可以复用视觉处理结构。下面的数量关系按每个采样帧保留相同数量特征的简化情况估算。",
            "若视频取 F 帧，每帧经过合并后有 P 个视觉向量，那么视觉序列约有 FP 个位置。保持总预算时，更多帧与更高空间分辨率需要相互分配：读取仪表数字要求空间细节，判断快速接触的顺序要求时间细节。实际数量还会受到相邻帧合并、动态分辨率和模型的特征压缩方式影响。"
          ],
          "equation": {
            "latex": "N_{\\rm visual}\\approx F\\,P",
            "plain": "视觉序列长度 N_visual≈采样帧数 F×每帧特征数 P",
            "terms": [
              {
                "symbol": "F",
                "meaning": "送入模型的采样帧数量"
              },
              {
                "symbol": "P",
                "meaning": "每帧合并后保留的视觉位置数"
              },
              {
                "symbol": "N_visual",
                "meaning": "本式按各帧相同分辨率、逐帧计数作预算估算"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"视觉序列长度 N_visual≈采样帧数 F×每帧特征数 P\"><mrow><msub><mi>N</mi><mrow><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">u</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">l</mi></mrow></msub><mo>≈</mo><mi>F</mi><mspace width=\"0.167em\" /><mi>P</mi></mrow></math>",
            "mathmlSource": "N_{\\rm visual}\\approx F\\,P"
          },
          "worked": {
            "title": "分清两种分辨率",
            "text": "总预算 1024 个视觉位置，可以分配为 8 帧×128 个位置，也可以分配为 16 帧×64 个位置。前者保留更多单帧细节，后者覆盖更密的时间变化。"
          }
        },
        {
          "title": "模型怎样知道动作的先后和快慢？",
          "text": "给每个视觉块标出它在什么时候、画面的什么位置出现。",
          "plain": [
            "一帧里的每个视觉块都有行列位置，视频还多一个时间位置。模型把这三类信息加入表示，就能把“左边的杯子”和“稍后移动的杯子”放回同一段过程里理解。",
            "取帧间隔变化时，保留真实时间尤其重要。两帧在序列里相邻，实际可能相隔半秒，也可能相隔五秒。Qwen2.5-VL 让时间位置跟随时间戳，帮助模型理解事件的速度与持续时间。"
          ],
          "paragraphs": [
            "Qwen2-VL 的多模态旋转位置编码将位置信息分为时间、高度与宽度三个部分；同帧视觉块共享时间位置，同时拥有各自的空间位置。Qwen2.5-VL 进一步让时间位置对应实际时间，使不同采样帧率的视频也能保留可比较的时间间隔。旋转位置编码通过改变查询与键的表示，让注意力分数能够反映这些相对位置关系。",
            "下面用一个固定时间单位 Δt 把时间戳映射成整数编号，展示真实时间怎样进入序列。模型具体的位置编码规则由架构决定，这个表达式强调的是编号间隔与时间间隔之间的关系。若任务要定位事件的起止点，训练数据也需要提供相应时间监督，让模型把视觉变化与输出时间联系起来。"
          ],
          "equation": {
            "latex": "\\tau_j=\\operatorname{round}(t_j/\\Delta t),\\qquad p_j=(\\tau_j,h_j,w_j)",
            "plain": "时间位置 τ_j=round(t_j/Δt)；视觉块位置 p_j=(τ_j,h_j,w_j)",
            "terms": [
              {
                "symbol": "t_j / Δt",
                "meaning": "画面的时间戳 / 用于说明时间编号的固定单位"
              },
              {
                "symbol": "h_j / w_j",
                "meaning": "视觉块在画面中的行 / 列位置"
              },
              {
                "symbol": "τ_j",
                "meaning": "量化时间编号；展示按真实时间编码的思想"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"时间位置 τ_j=round(t_j/Δt)；视觉块位置 p_j=(τ_j,h_j,w_j)\"><mrow><msub><mi>τ</mi><mi>j</mi></msub><mo>=</mo><mo>round</mo><mo stretchy=\"false\">(</mo><msub><mi>t</mi><mi>j</mi></msub><mo>/</mo><mi>Δ</mi><mi>t</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>p</mi><mi>j</mi></msub><mo>=</mo><mo stretchy=\"false\">(</mo><msub><mi>τ</mi><mi>j</mi></msub><mo>,</mo><msub><mi>h</mi><mi>j</mi></msub><mo>,</mo><msub><mi>w</mi><mi>j</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "\\tau_j=\\operatorname{round}(t_j/\\Delta t),\\qquad p_j=(\\tau_j,h_j,w_j)"
          },
          "worked": {
            "title": "相邻采样帧也可以相隔很久",
            "text": "时间单位取 0.1 秒时，位于 0.2 秒与 1.0 秒的画面编号为 2 和 10。即使它们恰好是输入中的相邻两帧，仍保留 0.8 秒的间隔。"
          }
        },
        {
          "title": "长视频怎样找到问题对应的片段？",
          "text": "先找事件大致发生的位置，再围绕该区域读取更多细节。",
          "plain": [
            "视频越长，逐帧细看所需的计算越多。一个常用思路是先稀疏取帧了解全局，再根据问题找到候选片段，最后在片段内密集取帧，检查关键动作和前后关系。",
            "回答“发生了什么”需要描述事件；回答“什么时候发生”还要给出起止时间。后一任务可以比较预测区间与标注区间的重合程度，从而检查模型是否真的找准时间位置。"
          ],
          "paragraphs": [
            "长视频处理可以在系统层采用粗到细的检索与理解流程：第一阶段用较少画面覆盖全片，选出与问题相关的时间段；第二阶段在候选段增加取帧密度和上下文，再生成回答。这个流程把计算预算集中在需要区分的事件附近。它是一种可组合的视频问答设计，具体视频模型也可以直接接收覆盖全片的视觉序列。",
            "时间定位常用时间交并比衡量区间质量。先求预测区间与标注区间的重合长度，再除以它们并集覆盖的长度；完全重合时为一，没有重合时为零。片段特别短时，边界偏移对指标影响更大，所以还应关注不同事件长度和快慢动作的表现。事件类型判断和时间边界定位可以分开评估。"
          ],
          "equation": {
            "latex": "\\operatorname{tIoU}=\\frac{|[s_p,e_p]\\cap[s_g,e_g]|}{|[s_p,e_p]\\cup[s_g,e_g]|}",
            "plain": "时间交并比 tIoU=预测区间与标注区间的交集长度/并集长度",
            "terms": [
              {
                "symbol": "s_p / e_p",
                "meaning": "预测事件的开始 / 结束时间"
              },
              {
                "symbol": "s_g / e_g",
                "meaning": "标注事件的开始 / 结束时间"
              },
              {
                "symbol": "|区间|",
                "meaning": "区间持续时间；两个区间均取有效起止顺序"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"时间交并比 tIoU=预测区间与标注区间的交集长度/并集长度\"><mrow><mo>tIoU</mo><mo>=</mo><mfrac><mrow><mo stretchy=\"false\">|</mo><mo stretchy=\"false\">[</mo><msub><mi>s</mi><mi>p</mi></msub><mo>,</mo><msub><mi>e</mi><mi>p</mi></msub><mo stretchy=\"false\">]</mo><mo>∩</mo><mo stretchy=\"false\">[</mo><msub><mi>s</mi><mi>g</mi></msub><mo>,</mo><msub><mi>e</mi><mi>g</mi></msub><mo stretchy=\"false\">]</mo><mo stretchy=\"false\">|</mo></mrow><mrow><mo stretchy=\"false\">|</mo><mo stretchy=\"false\">[</mo><msub><mi>s</mi><mi>p</mi></msub><mo>,</mo><msub><mi>e</mi><mi>p</mi></msub><mo stretchy=\"false\">]</mo><mo>∪</mo><mo stretchy=\"false\">[</mo><msub><mi>s</mi><mi>g</mi></msub><mo>,</mo><msub><mi>e</mi><mi>g</mi></msub><mo stretchy=\"false\">]</mo><mo stretchy=\"false\">|</mo></mrow></mfrac></mrow></math>",
            "mathmlSource": "\\operatorname{tIoU}=\\frac{|[s_p,e_p]\\cap[s_g,e_g]|}{|[s_p,e_p]\\cup[s_g,e_g]|}"
          },
          "worked": {
            "title": "区间对上了多少",
            "text": "标注为 4–8 秒，预测为 5–9 秒。重合 3 秒，并集覆盖 5 秒，因此 tIoU=3/5=0.6。"
          }
        }
      ],
      "flow": {
        "title": "从视频画面到事件回答",
        "steps": [
          {
            "label": "取帧与记时",
            "input": "原始视频 + 问题",
            "operation": "按任务需要抽取画面，并保留每帧真实时间戳。取帧频率控制时间细节，图像分辨率控制空间细节，两者共同决定后续序列长度。",
            "output": "画面 I₁…I_F + 时间 t₁…t_F"
          },
          {
            "label": "提取视觉特征",
            "input": "采样画面与局部图块",
            "operation": "视觉编码器把画面变成局部特征，再通过特征合并减少位置数量。每个向量保留画面内容，并与对应的时间和空间位置关联。",
            "output": "带时间/空间位置的视觉向量"
          },
          {
            "label": "结合问题理解",
            "input": "视觉序列 + 文字问题",
            "operation": "语言模型读取问题与视觉表示，关注相关对象、动作及前后关系。时间信息帮助区分外观相似但出现在不同阶段的画面。",
            "output": "围绕问题组织的上下文表示"
          },
          {
            "label": "回答与定位",
            "input": "事件表示 + 输出任务",
            "operation": "模型按任务输出事件描述或时间区间。描述质量与时间定位可以分别评估，从而看清内容理解和边界判断各自的效果。",
            "output": "文字答案 / 事件起止时间"
          }
        ],
        "caption": "画面回答“是什么”，空间位置回答“在哪里”，时间位置回答“何时、先后与多久”。"
      },
      "sources": [
        {
          "title": "Qwen2-VL · 原论文",
          "url": "https://arxiv.org/html/2409.12191v1",
          "focus": "第 2 节、图 2：图像与视频编码、视觉特征合并和时间/高度/宽度位置编码。"
        },
        {
          "title": "Qwen2.5-VL · 原论文",
          "url": "https://arxiv.org/html/2502.13923v1",
          "focus": "第 2.1.2–2.1.3 节：动态帧率，以及与真实时间对齐的位置编码。"
        }
      ],
      "connections": [
        "multimodal-alignment",
        "llm-agent-memory",
        "memory-world-handbook"
      ],
      "diagram": [],
      "figures": [
        {
          "id": "qwen2-vl",
          "file": "qwen2-vl.png",
          "sourceUrl": "https://arxiv.org/pdf/2409.12191v2",
          "paperTitle": "Qwen2-VL: Enhancing Vision-Language Model's Perception of the World at Any Resolution",
          "authors": "Peng Wang、Shuai Bai 等",
          "year": 2024,
          "figure": "Figure 2",
          "page": 4,
          "alt": "Qwen2-VL 原图：不同分辨率的长图、小图、普通图像和视频经视觉编码器变成不同数量的视觉 token，再与文字一起进入语言模型。",
          "reading": [
            "先看底部：输入既可以是长图、小图、普通照片，也可以是按时间排列的视频帧。",
            "看中间各段 token：图片分辨率不同，视觉 token 的数量也不同；视频需要把多帧信息送入模型。",
            "再看顶部：视觉 token 与文字 token 排成共同的输入序列，由语言模型结合画面内容回答问题。"
          ],
          "guideIds": [
            "multimodal-video"
          ],
          "width": 1801,
          "height": 1158,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/qwen2-vl.png"
        }
      ],
      "diagrams": [
        {
          "id": "multimodal-video-video-patches",
          "file": "multimodal-video-video-patches.svg",
          "guideId": "multimodal-video",
          "sectionIndex": 0,
          "title": "三帧视频变成十二个带时间位置的视觉块",
          "caption": "三帧各提供四个视觉块，按时间组织后形成十二个带位置的输入。",
          "alt": "三个时间点中的橙色方块逐步向右移动，每帧划分成四块并拼成十二个视觉块的序列。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/multimodal-video-video-patches.svg"
        },
        {
          "id": "multimodal-video-video-time",
          "file": "multimodal-video-video-time.svg",
          "guideId": "multimodal-video",
          "sectionIndex": 1,
          "title": "同样三幅画面，时间间隔改变图像运动速度",
          "caption": "相同的画面位移除以不同时间间隔，会得到不同的图像运动速度。",
          "alt": "两排画面的方块位置相同，上排经过两秒，下排经过半秒，对应每秒三十和一百二十像素。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/multimodal-video-video-time.svg"
        }
      ]
    }
  },
  {
    "id": "diffusion-flow",
    "category": "llm",
    "title": "扩散模型与流匹配",
    "subtitle": "扩散与流匹配都学习把简单噪声分布变成数据分布；关键在于训练目标描述什么变化，以及生成时怎样沿这条变化路径前进。",
    "lead": "扩散与流匹配都学习把简单噪声分布变成数据分布；关键在于训练目标描述什么变化，以及生成时怎样沿这条变化路径前进。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "DDPM",
        "url": "https://arxiv.org/html/2006.11239v2",
        "focus": "算法 1–2：噪声预测与反向采样；第 3.4 节：简化训练目标"
      },
      {
        "title": "Flow Matching",
        "url": "https://arxiv.org/html/2210.02747v2",
        "focus": "第 3.2 节：条件流匹配；第 4.1 节：扩散路径与最优传输路径"
      }
    ],
    "resourceIds": [
      "diffusion-policy",
      "flow-matching-guide",
      "mit-flow-diffusion"
    ],
    "knowledge": {
      "id": "diffusion-flow",
      "category": "llm",
      "direction": "multimodal-generation",
      "title": "扩散模型与流匹配",
      "summary": "扩散与流匹配都学习把简单噪声分布变成数据分布；关键在于训练目标描述什么变化，以及生成时怎样沿这条变化路径前进。",
      "essentials": [
        {
          "title": "模型为什么能够从噪声里生成图像？",
          "text": "训练时知道加入了什么噪声，生成时用学到的去噪方向逐步构造样本。",
          "paragraphs": [
            "从真实样本取一份数据，再按时间步混入高斯噪声，就能构造噪声强度不同的训练输入。网络同时接收带噪样本与时间，预测其中加入的噪声。因为噪声由程序采样，监督目标可以直接得到。网络必须利用数据的统计结构，才能从被破坏的观测中估计噪声和原始内容。",
            "生成从近似纯噪声开始，依次使用网络预测执行反向更新。同一个带噪观测可以对应多种原始数据与噪声的组合，均方误差最优预测对应条件平均意义上的估计。模型从这些组合中学习噪声分布与数据分布之间的恢复规律，生成时依据这条规律构造新样本。"
          ],
          "equation": {
            "latex": "x_t=\\sqrt{\\bar\\alpha_t}x_0+\\sqrt{1-\\bar\\alpha_t}\\epsilon,\\qquad\\mathcal L_\\epsilon=\\mathbb E\\|\\epsilon-\\epsilon_\\theta(x_t,t)\\|^2",
            "plain": "x_t=√ᾱ_t x_0+√(1−ᾱ_t)ε；L=E‖ε−εθ(x_t,t)‖²",
            "terms": [
              {
                "symbol": "x_0",
                "meaning": "干净训练样本"
              },
              {
                "symbol": "ε",
                "meaning": "标准高斯噪声"
              },
              {
                "symbol": "ᾱ_t",
                "meaning": "随前向加噪时间下降的信号系数"
              },
              {
                "symbol": "ε_θ",
                "meaning": "网络的噪声预测"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"x_t=√ᾱ_t x_0+√(1−ᾱ_t)ε；L=E‖ε−εθ(x_t,t)‖²\"><mrow><msub><mi>x</mi><mi>t</mi></msub><mo>=</mo><msqrt><mrow><msub><mover><mi>α</mi><mo stretchy=\"true\">¯</mo></mover><mi>t</mi></msub></mrow></msqrt><msub><mi>x</mi><mn>0</mn></msub><mo>+</mo><msqrt><mrow><mn>1</mn><mo>−</mo><msub><mover><mi>α</mi><mo stretchy=\"true\">¯</mo></mover><mi>t</mi></msub></mrow></msqrt><mi>ϵ</mi><mo>,</mo><mspace width=\"2em\" /><msub><mi mathvariant=\"script\">L</mi><mi>ϵ</mi></msub><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mo fence=\"false\" stretchy=\"false\">‖</mo><mi>ϵ</mi><mo>−</mo><msub><mi>ϵ</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>x</mi><mi>t</mi></msub><mo>,</mo><mi>t</mi><mo stretchy=\"false\">)</mo><msup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msup></mrow></math>",
            "mathmlSource": "x_t=\\sqrt{\\bar\\alpha_t}x_0+\\sqrt{1-\\bar\\alpha_t}\\epsilon,\\qquad\\mathcal L_\\epsilon=\\mathbb E\\|\\epsilon-\\epsilon_\\theta(x_t,t)\\|^2"
          },
          "plain": [
            "扩散训练把已知噪声加入真实图像，再让网络估计加入的噪声。程序知道噪声是什么，因此能直接计算预测误差；反复训练后，网络学到不同破坏程度下数据应该具有的结构。",
            "生成时从随机噪声开始，网络根据当前状态预测更新方向，采样器再逐步调整状态。每轮使用更新后的结果继续计算，最终把原先随机的内容变成符合训练分布和输入条件的样本。"
          ]
        },
        {
          "title": "流匹配学习的方向怎样带来新样本？",
          "text": "流匹配通过监督瞬时变化方向，得到从简单分布流向数据的生成动力学。",
          "paragraphs": [
            "考虑从噪声到数据的直线插值：时间为零时是噪声，时间为一时是数据，中间状态按比例混合。对这一对端点，路径速度就是数据减噪声。训练网络在随机时间和中间状态预测这个速度，即可获得条件流匹配的简单形式。这里的时间方向与前面扩散的加噪时间方向相反。",
            "推理时未知目标数据，网络只根据当前状态与时间提供速度，再由数值积分逐步更新状态。训练对许多噪声和数据配对取平均，使网络学到能推动整体分布变化的速度场。直线路径只是常用构造；路径选择、端点配对和求解步数都会影响学习难度以及最终采样误差。"
          ],
          "equation": {
            "latex": "z_t=(1-t)\\epsilon+tx,\\quad u=x-\\epsilon,\\quad\\mathcal L_{\\rm CFM}=\\mathbb E\\|v_\\theta(z_t,t)-u\\|^2,\\quad\\frac{dz}{dt}=v_\\theta(z,t)",
            "plain": "z_t=(1−t)ε+tx；目标速度 u=x−ε；最小化 E‖vθ−u‖²，生成时积分 dz/dt=vθ",
            "terms": [
              {
                "symbol": "x",
                "meaning": "数据端点"
              },
              {
                "symbol": "z_t",
                "meaning": "由噪声向数据运动的中间状态"
              },
              {
                "symbol": "u",
                "meaning": "该配对路径的目标速度"
              },
              {
                "symbol": "v_θ",
                "meaning": "学习的速度场"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"z_t=(1−t)ε+tx；目标速度 u=x−ε；最小化 E‖vθ−u‖²，生成时积分 dz/dt=vθ\"><mrow><msub><mi>z</mi><mi>t</mi></msub><mo>=</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>t</mi><mo stretchy=\"false\">)</mo><mi>ϵ</mi><mo>+</mo><mi>t</mi><mi>x</mi><mo>,</mo><mspace width=\"1em\" /><mi>u</mi><mo>=</mo><mi>x</mi><mo>−</mo><mi>ϵ</mi><mo>,</mo><mspace width=\"1em\" /><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">F</mi><mi mathvariant=\"normal\">M</mi></mrow></msub><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>v</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>z</mi><mi>t</mi></msub><mo>,</mo><mi>t</mi><mo stretchy=\"false\">)</mo><mo>−</mo><mi>u</mi><msup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn></msup><mo>,</mo><mspace width=\"1em\" /><mfrac><mrow><mi>d</mi><mi>z</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac><mo>=</mo><msub><mi>v</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>z</mi><mo>,</mo><mi>t</mi><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "z_t=(1-t)\\epsilon+tx,\\quad u=x-\\epsilon,\\quad\\mathcal L_{\\rm CFM}=\\mathbb E\\|v_\\theta(z_t,t)-u\\|^2,\\quad\\frac{dz}{dt}=v_\\theta(z,t)"
          },
          "worked": {
            "title": "一维路径",
            "text": "噪声端点为 −1、数据端点为 3 时，t=0.25 的状态为 0，配对目标速度为 4。网络训练时只见状态与时间，不见数据端点。"
          },
          "plain": [
            "流匹配先规定从噪声走向数据的路径，再训练网络预测路径上的移动速度。以直线连接两端为例，训练目标就是两端的差值；网络学会在不同中间状态和时间给出合适方向。",
            "生成时，采样器沿网络预测的速度不断前进。更多更新步可以更细致地跟随这条路径，同时消耗更多计算；路径怎么定义、网络预测多准与采样步长，共同影响最终结果。"
          ]
        },
        {
          "title": "怎样看清扩散和流匹配之间的关系？",
          "text": "去噪预测与速度预测的关系，需要先固定同一条路径和时间约定。",
          "paragraphs": [
            "对一般高斯插值，把中间状态写成信号系数乘数据、再加噪声系数乘噪声。对时间求导便得到速度：两项系数的导数分别乘对应端点。若已预测噪声，可以先从中间状态消去数据，再把速度表示成当前状态与噪声预测的组合。这个推导解释了不同预测参数化为何可以相互联系。",
            "参数化转换在特定路径和噪声设定下建立两类目标的联系。具体方法还由时间抽样权重、条件路径、噪声强度和数值求解方式共同决定。文字条件可以进入每次网络预测，图像也可以先压缩到潜空间再生成。比较模型时，应分开描述训练目标、生成轨迹和输入输出表示。"
          ],
          "equation": {
            "latex": "z_t=\\alpha_t x+\\sigma_t\\epsilon,\\qquad v_t=\\frac{\\dot\\alpha_t}{\\alpha_t}z_t+\\left(\\dot\\sigma_t-\\frac{\\dot\\alpha_t\\sigma_t}{\\alpha_t}\\right)\\epsilon\\quad(\\alpha_t\\ne0)",
            "plain": "若 z_t=α_t x+σ_t ε，则 v_t=(α̇_t/α_t)z_t+(σ̇_t−α̇_tσ_t/α_t)ε",
            "terms": [
              {
                "symbol": "α_t,σ_t",
                "meaning": "同一插值路径的信号和噪声系数"
              },
              {
                "symbol": "点号",
                "meaning": "对时间求导"
              },
              {
                "symbol": "v_t",
                "meaning": "配对路径速度；预测时用网络估计相应条件量"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"若 z_t=α_t x+σ_t ε，则 v_t=(α̇_t/α_t)z_t+(σ̇_t−α̇_tσ_t/α_t)ε\"><mrow><msub><mi>z</mi><mi>t</mi></msub><mo>=</mo><msub><mi>α</mi><mi>t</mi></msub><mi>x</mi><mo>+</mo><msub><mi>σ</mi><mi>t</mi></msub><mi>ϵ</mi><mo>,</mo><mspace width=\"2em\" /><msub><mi>v</mi><mi>t</mi></msub><mo>=</mo><mfrac><mrow><msub><mover><mi>α</mi><mo>˙</mo></mover><mi>t</mi></msub></mrow><mrow><msub><mi>α</mi><mi>t</mi></msub></mrow></mfrac><msub><mi>z</mi><mi>t</mi></msub><mo>+</mo><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><msub><mover><mi>σ</mi><mo>˙</mo></mover><mi>t</mi></msub><mo>−</mo><mfrac><mrow><msub><mover><mi>α</mi><mo>˙</mo></mover><mi>t</mi></msub><msub><mi>σ</mi><mi>t</mi></msub></mrow><mrow><msub><mi>α</mi><mi>t</mi></msub></mrow></mfrac><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow><mi>ϵ</mi><mspace width=\"1em\" /><mo stretchy=\"false\">(</mo><msub><mi>α</mi><mi>t</mi></msub><mo>≠</mo><mn>0</mn><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "z_t=\\alpha_t x+\\sigma_t\\epsilon,\\qquad v_t=\\frac{\\dot\\alpha_t}{\\alpha_t}z_t+\\left(\\dot\\sigma_t-\\frac{\\dot\\alpha_t\\sigma_t}{\\alpha_t}\\right)\\epsilon\\quad(\\alpha_t\\ne0)"
          },
          "decision": {
            "title": "看清比较对象",
            "text": "先对齐路径和时间方向，再比较噪声、数据或速度预测；端点处还需使用不含除零的等价形式。"
          },
          "plain": [
            "两类方法都在学习从简单分布到数据分布的变化。对相同路径，预测噪声与预测速度可以通过数学关系换算；理解它们时，可以先确认每个时间位置代表怎样的中间状态。",
            "文字条件会影响每一步预测，让结果贴合描述。图像也可以先压缩成潜变量，也就是较小的连续数组，在这个空间完成生成后再解码；这会降低每轮处理的空间规模。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "噪声 ↔ 数据",
          "text": "训练时定义可采样的中间状态"
        },
        {
          "label": "中间状态 + 时间 + 条件",
          "text": "网络预测噪声或变化速度"
        },
        {
          "label": "逐步更新 → 样本",
          "text": "采样器把预测转成生成轨迹"
        }
      ],
      "connections": [
        "unified-multimodal",
        "multimodal-alignment"
      ],
      "sources": [
        {
          "title": "DDPM",
          "url": "https://arxiv.org/html/2006.11239v2",
          "focus": "算法 1–2：噪声预测与反向采样；第 3.4 节：简化训练目标"
        },
        {
          "title": "Flow Matching",
          "url": "https://arxiv.org/html/2210.02747v2",
          "focus": "第 3.2 节：条件流匹配；第 4.1 节：扩散路径与最优传输路径"
        }
      ],
      "comparison": {
        "headers": [
          "机制",
          "训练时预测",
          "生成时执行"
        ],
        "rows": [
          [
            "典型 DDPM",
            "加入的噪声",
            "逐步反向去噪"
          ],
          [
            "流匹配",
            "概率路径的速度",
            "沿速度场数值积分"
          ]
        ]
      },
      "flow": {
        "title": "潜空间扩散生成：随机数组怎样逐步成为图像",
        "steps": [
          {
            "label": "初始化潜变量",
            "input": "随机种子、文字条件与目标图像尺寸",
            "operation": "按目标潜空间尺寸采样高斯噪声，得到后续更新的起点，同时编码文字条件。潜空间使用较小数组保存图像信息，因此生成网络可以在较少位置上反复计算每一步更新。",
            "output": "初始噪声 z_T：C×h×w；文字特征，送入预测网络"
          },
          {
            "label": "预测当前噪声",
            "input": "当前 z_t：C×h×w；时间 t 与文字特征",
            "operation": "将当前潜变量、噪声强度对应的时间和文字条件送入网络，预测其中的噪声成分。时间让网络知道当前处于哪种噪声程度，文字则影响恢复时应该形成的内容和关系。",
            "output": "噪声预测 ε：C×h×w，送入采样器"
          },
          {
            "label": "迭代更新潜图",
            "input": "当前潜变量、噪声预测与采样时间表",
            "operation": "采样器结合当前状态和噪声预测，计算下一步噪声程度更低的状态。将新状态再次送回预测网络，沿时间表重复更新，直到获得适合解码的连续图像表示，再进入最终恢复步骤。",
            "output": "最终潜变量 z_0：C×h×w，送入图像解码器"
          },
          {
            "label": "解码生成图像",
            "input": "最终潜变量 z_0：C×h×w",
            "operation": "用图像解码器把压缩表示恢复为像素数组，补回输出所需的空间分辨率。解码器把潜空间中的结构转成可见颜色和纹理，因此它与前面的生成网络共同决定最终图像质量。",
            "output": "图像：H×W×3 像素数组"
          }
        ],
        "caption": "图中采用潜空间扩散路线，噪声预测和状态更新反复执行，最后一次性解码成图像。 下方 DDPM 原图展示像素空间的加噪与去噪；潜空间扩散先压缩图像，再对压缩后的数组执行这一过程。"
      },
      "figures": [
        {
          "id": "ddpm",
          "file": "ddpm.png",
          "sourceUrl": "https://arxiv.org/pdf/2006.11239v2",
          "paperTitle": "Denoising Diffusion Probabilistic Models",
          "authors": "Jonathan Ho、Ajay Jain、Pieter Abbeel",
          "year": 2020,
          "figure": "Figure 2",
          "page": 2,
          "alt": "DDPM 原论文机制图：右侧 x0 是清晰图像，左侧 xT 是噪声；虚线 q 表示逐步加噪，实线 pθ 表示模型学习的反向去噪。",
          "reading": [
            "先找到两端：右边 x₀ 是清晰图像，左边 xT 是接近纯噪声的图像，中间是不同噪声程度的状态。",
            "训练时沿虚线 q 的方向加噪：从右向左逐步破坏图像。这样可以构造带噪输入，以及模型要学习的去噪目标。",
            "生成时沿实线 pθ 从左向右走：从随机噪声开始，反复预测更清晰的状态，最终得到一张图像。"
          ],
          "guideIds": [
            "diffusion-flow"
          ],
          "width": 1801,
          "height": 297,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/ddpm.png"
        }
      ],
      "diagrams": [
        {
          "id": "diffusion-flow-diffusion-clouds",
          "file": "diffusion-flow-diffusion-clouds.svg",
          "guideId": "diffusion-flow",
          "sectionIndex": 0,
          "title": "训练构造加噪样本，生成逐步降低噪声",
          "caption": "训练从数据构造不同噪声程度的样本，生成从噪声出发反复更新。",
          "alt": "三组点云从双簇数据变成中间状态再变成高斯噪声，并标注训练和生成方向。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/diffusion-flow-diffusion-clouds.svg"
        },
        {
          "id": "diffusion-flow-flow-path",
          "file": "diffusion-flow-flow-path.svg",
          "guideId": "diffusion-flow",
          "sectionIndex": 1,
          "title": "直线路径的流匹配：学习当前位置该往哪里移动",
          "caption": "已知两端即可构造中间状态与速度目标，模型学习预测每个时间位置的移动方向。",
          "alt": "噪声零零与数据二一之间的直线标出三个时刻，并展示恒定速度二一和半步更新。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/diffusion-flow-flow-path.svg"
        }
      ]
    }
  },
  {
    "id": "unified-multimodal",
    "category": "llm",
    "title": "多模态理解与生成的统一",
    "subtitle": "统一多模态模型在共享骨干中处理文字和视觉内容，既解释输入，也产生新内容；不同模态仍可采用不同表示与训练目标。",
    "lead": "统一多模态模型在共享骨干中处理文字和视觉内容，既解释输入，也产生新内容；不同模态仍可采用不同表示与训练目标。",
    "level": "进阶",
    "track": "frontier",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "Transfusion",
        "url": "https://arxiv.org/html/2408.11039v1",
        "focus": "第 3 节：数据表示、注意力与联合目标；图 3–4：图像接口与掩码"
      },
      {
        "title": "Show-o",
        "url": "https://arxiv.org/html/2408.12528v1",
        "focus": "第 3 节：自回归与离散扩散的统一；第 4.5 节：图像表示消融"
      }
    ],
    "resourceIds": [
      "mit-flow-diffusion"
    ],
    "knowledge": {
      "id": "unified-multimodal",
      "category": "llm",
      "direction": "multimodal-generation",
      "title": "多模态理解与生成的统一",
      "summary": "统一多模态模型在共享骨干中处理文字和视觉内容，既解释输入，也产生新内容；不同模态仍可采用不同表示与训练目标。",
      "essentials": [
        {
          "title": "文字与图像怎样共享同一个模型？",
          "text": "统一模型需要协调语言语义与视觉重建，而不只是把图片编号接到句子后面。",
          "paragraphs": [
            "文字通常用离散词表表示，图像则可由编码器压成连续潜变量块，也可量化成离散码本编号。理解任务关注与问题相关的对象和关系，生成任务还要重建纹理与布局。统一架构需要同时保留这两类信号：共享上下文和推理参数，输入输出接口仍可保留模态专门的编码与解码。",
            "Transfusion 把连续图像块投影进与文字相同宽度的隐藏空间，图像输出再映射回潜变量维度。Show-o 采用离散图像表示与离散去噪机制，展示另一种统一途径。两条路线的核心差异在于视觉信息怎样编码和恢复，不能仅凭是否使用同一个 Transformer 判断它们的训练目标相同。"
          ],
          "equation": {
            "latex": "h_{\\rm text}=E[w],\\qquad h_{\\rm image}=P_{\\rm in}(z),\\qquad\\hat u=P_{\\rm out}(h)",
            "plain": "文字 h=E[w]；图像 h=P_in(z)；视觉预测 û=P_out(h)",
            "terms": [
              {
                "symbol": "w",
                "meaning": "文字词元编号"
              },
              {
                "symbol": "z",
                "meaning": "连续视觉潜变量；此式描述连续接口路线"
              },
              {
                "symbol": "P_in,P_out",
                "meaning": "视觉空间与共享隐藏空间之间的映射"
              },
              {
                "symbol": "û",
                "meaning": "视觉目标的预测，例如噪声或速度，取决于训练参数化"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"文字 h=E[w]；图像 h=P_in(z)；视觉预测 û=P_out(h)\"><mrow><msub><mi>h</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">x</mi><mi mathvariant=\"normal\">t</mi></mrow></msub><mo>=</mo><mi>E</mi><mo stretchy=\"false\">[</mo><mi>w</mi><mo stretchy=\"false\">]</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>h</mi><mrow><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">m</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">e</mi></mrow></msub><mo>=</mo><msub><mi>P</mi><mrow><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">n</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>z</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><mover accent=\"true\"><mi>u</mi><mo>^</mo></mover><mo>=</mo><msub><mi>P</mi><mrow><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">u</mi><mi mathvariant=\"normal\">t</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>h</mi><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "h_{\\rm text}=E[w],\\qquad h_{\\rm image}=P_{\\rm in}(z),\\qquad\\hat u=P_{\\rm out}(h)"
          },
          "plain": [
            "文字可以表示为词表编号，图像可以表示为连续的压缩数组。先把两者映射到相同宽度的向量，再放进共享网络，模型就能在同一上下文中读取文字要求和视觉内容。",
            "图像理解需要获取物体与关系，图像生成还需要恢复颜色、纹理和布局。共享网络可以利用两类任务的数据，图像输入与输出仍通过各自的映射和解码步骤完成表示转换。"
          ]
        },
        {
          "title": "同一个模型怎样学习两种输出目标？",
          "text": "一个共享网络可以同时优化文字分类与图像重建目标。",
          "paragraphs": [
            "文字位置使用下一词元交叉熵，图像位置使用噪声、速度或其他重建目标。共享参数接收来自两种损失的梯度，因此可能形成有益迁移，也可能出现训练侧重的竞争。损失权重、样本比例和每种模态的词元数量都会影响梯度贡献，应明确按样本还是按位置归一化。",
            "连续图像路线不需要把每个像素值转换成词表分类问题，但仍需要学习如何在文字条件下生成视觉结构。提高图像损失权重可以加强相应监督，却不能凭空补充缺失的计数或空间关系数据。理解与生成指标应分别观察，才能分辨共享训练是在改善两者，还是只让一个目标占据更多容量。"
          ],
          "equation": {
            "latex": "\\mathcal L=\\lambda_{\\rm text}\\frac{1}{N_{\\rm text}}\\sum_{i\\in\\mathcal T}\\ell_{\\rm CE}^{(i)}+\\lambda_{\\rm image}\\frac{1}{N_{\\rm image}}\\sum_{j\\in\\mathcal I}\\ell_{\\rm denoise}^{(j)}",
            "plain": "L=λ_text×平均文字交叉熵+λ_image×平均图像重建损失",
            "terms": [
              {
                "symbol": "𝒯,𝓘",
                "meaning": "参与各自监督的文字与图像位置"
              },
              {
                "symbol": "N_text,N_image",
                "meaning": "相应有效位置数"
              },
              {
                "symbol": "λ_text,λ_image",
                "meaning": "两种目标的权重；式中归一化为明确的示意设置"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L=λ_text×平均文字交叉熵+λ_image×平均图像重建损失\"><mrow><mi mathvariant=\"script\">L</mi><mo>=</mo><msub><mi>λ</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">x</mi><mi mathvariant=\"normal\">t</mi></mrow></msub><mfrac><mrow><mn>1</mn></mrow><mrow><msub><mi>N</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">x</mi><mi mathvariant=\"normal\">t</mi></mrow></msub></mrow></mfrac><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mi mathvariant=\"script\">T</mi></mrow></munder><msubsup><mi>ℓ</mi><mrow><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">E</mi></mrow><mrow><mo stretchy=\"false\">(</mo><mi>i</mi><mo stretchy=\"false\">)</mo></mrow></msubsup><mo>+</mo><msub><mi>λ</mi><mrow><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">m</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">e</mi></mrow></msub><mfrac><mrow><mn>1</mn></mrow><mrow><msub><mi>N</mi><mrow><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">m</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">e</mi></mrow></msub></mrow></mfrac><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><mi mathvariant=\"script\">I</mi></mrow></munder><msubsup><mi>ℓ</mi><mrow><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">n</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">e</mi></mrow><mrow><mo stretchy=\"false\">(</mo><mi>j</mi><mo stretchy=\"false\">)</mo></mrow></msubsup></mrow></math>",
            "mathmlSource": "\\mathcal L=\\lambda_{\\rm text}\\frac{1}{N_{\\rm text}}\\sum_{i\\in\\mathcal T}\\ell_{\\rm CE}^{(i)}+\\lambda_{\\rm image}\\frac{1}{N_{\\rm image}}\\sum_{j\\in\\mathcal I}\\ell_{\\rm denoise}^{(j)}"
          },
          "worked": {
            "title": "先明确平均方式",
            "text": "同一批次有 100 个文字位置、1000 个图像位置时，直接求和与分别平均会给图像目标不同权重，即使 λ 都设为 1。"
          },
          "plain": [
            "文字位置学习预测下一个词元，连续图像位置学习噪声或其他重建目标。两部分误差都传到共享参数，因此模型会同时调整语言能力和视觉生成能力，让它们适应同一组上下文。",
            "训练时需要明确两种误差的权重，以及每种模态按多少位置取平均。图像通常包含较多位置，单独规范平均方式能帮助控制贡献，再用各自的理解和生成指标观察训练效果。"
          ]
        },
        {
          "title": "图像内部为什么可以同时交换信息？",
          "text": "跨模态因果顺序和单幅图像内部的双向交互可以同时成立。",
          "paragraphs": [
            "把每个文字词元看成一个单独块，把同一幅图像的全部潜变量看成一个图像块。后面的块可读取前面块，图像块内部则允许所有图块相互读取，便于整体去噪。这样文字生成仍遵守先后顺序，同时图像中的不同区域可以在同一次预测中交换信息，而不是强制逐像素自回归。",
            "生成过程中，模型可以先产生文字和图像起始标记，再初始化图像噪声并多次更新，完成后继续生成文字。去噪迭代会改变图像位置的表示，所以这些位置的缓存需要随迭代重新处理，不能直接复用旧的带噪表示。共享模型统一了条件上下文，输出调度仍须遵循各模态的生成机制。"
          ],
          "equation": {
            "latex": "M_{ij}=\\begin{cases}0&b(j)\\le b(i)\\\\-\\infty&b(j)>b(i)\\end{cases}",
            "plain": "块因果掩码：被读取位置的块编号 b(j)≤查询块编号 b(i) 时可见",
            "terms": [
              {
                "symbol": "b(i)",
                "meaning": "位置 i 所属块；单个文字词元独占一块，同幅图像共享一块"
              },
              {
                "symbol": "M",
                "meaning": "同时允许图像内部双向交互的掩码示意"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"块因果掩码：被读取位置的块编号 b(j)≤查询块编号 b(i) 时可见\"><mrow><msub><mi>M</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">{</mo><mtable><mtr><mtd columnalign=\"left\"><mn>0</mn></mtd><mtd columnalign=\"left\"><mi>b</mi><mo stretchy=\"false\">(</mo><mi>j</mi><mo stretchy=\"false\">)</mo><mo>≤</mo><mi>b</mi><mo stretchy=\"false\">(</mo><mi>i</mi><mo stretchy=\"false\">)</mo></mtd></mtr><mtr><mtd columnalign=\"left\"><mo>−</mo><mo>∞</mo></mtd><mtd columnalign=\"left\"><mi>b</mi><mo stretchy=\"false\">(</mo><mi>j</mi><mo stretchy=\"false\">)</mo><mo>&gt;</mo><mi>b</mi><mo stretchy=\"false\">(</mo><mi>i</mi><mo stretchy=\"false\">)</mo></mtd></mtr></mtable></mrow></mrow></math>",
            "mathmlSource": "M_{ij}=\\begin{cases}0&b(j)\\le b(i)\\\\-\\infty&b(j)>b(i)\\end{cases}"
          },
          "decision": {
            "title": "判断统一方式",
            "text": "分别检查表示是否共享、骨干是否共享、损失是否相同、采样机制是否相同；这四个问题具有不同答案。"
          },
          "plain": [
            "文字按序列先后读取上下文，同一幅图像的多个图块则可以互相读取。图像去噪需要协调各区域的颜色和布局，这种内部连接让网络在一轮计算中同时考虑整幅图的结构。",
            "生成时可以先写文字，再进入多轮图像更新，完成后继续输出文字。整个过程共享已有上下文，文字使用逐词预测，图像使用对应的采样过程，调度程序负责安排两种输出。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "文字 / 图像 → 表示",
          "text": "离散词元或连续视觉块"
        },
        {
          "label": "共享骨干",
          "text": "跨模态上下文与参数共享"
        },
        {
          "label": "模态对应的输出目标",
          "text": "文字概率、图像去噪或离散重建"
        }
      ],
      "connections": [
        "diffusion-flow",
        "multimodal-alignment"
      ],
      "sources": [
        {
          "title": "Transfusion",
          "url": "https://arxiv.org/html/2408.11039v1",
          "focus": "第 3 节：数据表示、注意力与联合目标；图 3–4：图像接口与掩码"
        },
        {
          "title": "Show-o",
          "url": "https://arxiv.org/html/2408.12528v1",
          "focus": "第 3 节：自回归与离散扩散的统一；第 4.5 节：图像表示消融"
        }
      ],
      "comparison": {
        "headers": [
          "表示路线",
          "图像表示",
          "可用生成方式"
        ],
        "rows": [
          [
            "连续路线",
            "连续潜变量块",
            "扩散或流匹配"
          ],
          [
            "离散路线",
            "图像码本编号",
            "自回归或离散去噪"
          ]
        ]
      },
      "frontier": {
        "title": "理解能力能否迁移到生成任务？",
        "text": "2026 年的对照研究在计数、空间关系和文字任务上检验跨任务迁移：完全共享骨干与视觉编码器的模型表现出更稳定的迁移。研究重点从“同时会两种任务”推进到“两个任务怎样互相促进”。",
        "url": "https://arxiv.org/abs/2607.04423",
        "date": "2026.07.05"
      },
      "flow": {
        "title": "Transfusion 联合训练：图文样本怎样更新共享参数",
        "steps": [
          {
            "label": "准备图文表示",
            "input": "配对文本与图像：字符串和像素数组",
            "operation": "把文本转成词元编号，把图像压缩成连续潜变量块，再为图像采样噪声和时间。文字保留后续词元作为目标，图像保留加入的噪声作为目标，两类监督都能从样本中构造出来。",
            "output": "文字编号 M 项；带噪图像 N×c；对应监督目标"
          },
          {
            "label": "构造混合输入",
            "input": "文字编号、带噪图像块及图像时间",
            "operation": "将两类输入映射成相同宽度的向量，按样本顺序排列，并设置块因果掩码。后面的块读取前面的块，同幅图像内部互相读取，使语言顺序和图像整体处理同时体现在连接关系中。",
            "output": "混合表示：(M+N)×d；可见掩码，送入共享网络"
          },
          {
            "label": "按模态算预测",
            "input": "混合表示、时间信息与可见掩码",
            "operation": "共享网络处理全部可见上下文，再通过对应输出映射产生两种预测。文字位置得到词表概率，图像位置得到噪声估计，两者共同利用上下文，也分别对应各自需要优化的输出形式。",
            "output": "文字概率：M×词表大小；图像噪声预测：N×c"
          },
          {
            "label": "合并误差更新",
            "input": "文字预测与目标；图像预测与噪声目标",
            "operation": "计算文字交叉熵和图像去噪误差，按设定的平均方式与权重合并，再更新共享参数。这样每次训练都会让文字预测和视觉恢复共同影响模型，形成统一上下文下的多模态能力。",
            "output": "更新后的共享网络及输入输出映射"
          }
        ],
        "caption": "图中采用连续图像的联合训练路线：两种监督分别计算，再通过共享参数相互影响。"
      },
      "figures": [
        {
          "id": "transfusion",
          "file": "transfusion.png",
          "sourceUrl": "https://arxiv.org/pdf/2408.11039v1",
          "paperTitle": "Transfusion: Predict the Next Token and Diffuse Images with One Multi-Modal Model",
          "authors": "Chunting Zhou 等",
          "year": 2024,
          "figure": "Figure 1",
          "page": 2,
          "alt": "Transfusion 原图：文本 token 与图像潜在块进入同一个 Transformer；文本位置预测下一 token，图像位置学习去噪，BOI 与 EOI 标记图像边界。",
          "reading": [
            "先看底部：文字 token 和带噪的图像块排列在同一序列里，BOI、EOI 标出图像的起止位置。",
            "沿箭头穿过 Transformer：共享网络读取文字与图像上下文，得到每个位置的输出。",
            "对照顶部两种输出：文字位置学习预测下一个 token，图像位置学习去噪；两种训练目标在同一模型里配合。"
          ],
          "guideIds": [
            "unified-multimodal"
          ],
          "width": 1801,
          "height": 386,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/transfusion.png"
        }
      ],
      "diagrams": [
        {
          "id": "unified-multimodal-multimodal-mask",
          "file": "unified-multimodal-multimodal-mask.svg",
          "guideId": "unified-multimodal",
          "sectionIndex": 2,
          "title": "共享输入宽度，保留各模态的可见范围",
          "caption": "文字和图像共享向量宽度，图像内部可以互读，后续文字可以读取完整图像。",
          "alt": "八行混合输入表示与八乘八块因果掩码，图像四乘四子块允许双向注意力。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/unified-multimodal-multimodal-mask.svg"
        },
        {
          "id": "unified-multimodal-joint-loss",
          "file": "unified-multimodal-joint-loss.svg",
          "guideId": "unified-multimodal",
          "sectionIndex": 1,
          "title": "两种输出分别算误差，再共同更新共享参数",
          "caption": "文字的分类误差和图像的去噪误差分别归一化，再按权重合并。",
          "alt": "左侧三个词元概率与负对数损失，右侧四个噪声预测误差与均方误差，下方合并为总损失。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/unified-multimodal-joint-loss.svg"
        }
      ]
    }
  },
  {
    "id": "llm-agent-foundations",
    "category": "llm",
    "track": "foundation",
    "title": "Agent 基础：ReAct、工具与规划",
    "subtitle": "模型怎样从回答问题走向连续行动",
    "lead": "用一条观察—决策—行动循环，连接模型、工具和外部环境。",
    "level": "基础",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "ReAct · 原论文",
        "url": "https://arxiv.org/abs/2210.03629",
        "focus": "交替生成推理与行动，接收环境观测；§2 方法、§3–4 问答与交互任务"
      },
      {
        "title": "Toolformer · 原论文",
        "url": "https://arxiv.org/abs/2302.04761",
        "focus": "§2 候选调用、执行、损失筛选与语言模型微调"
      },
      {
        "title": "LATS · 原论文",
        "url": "https://arxiv.org/abs/2310.04406",
        "focus": "§3 选择、扩展、评估、模拟与回传；基于环境反馈的搜索"
      }
    ],
    "resourceIds": [
      "cs336"
    ],
    "knowledge": {
      "id": "llm-agent-foundations",
      "category": "llm",
      "direction": "agents",
      "title": "Agent 基础：ReAct、工具与规划",
      "summary": "Agent 把模型决策接到可执行工具，再用真实结果更新下一步。先读 ReAct 的循环，再看 Toolformer 怎样学习调用、Reflexion 怎样积累经验、LATS 怎样搜索行动路径。",
      "essentials": [
        {
          "title": "ReAct：模型怎样边获取信息、边决定下一步？",
          "text": "推理决定下一步要做什么，行动取得新信息，观测再改变后续决策。",
          "paragraphs": [
            "一次模型调用只能看到当前输入。复杂任务常要先查询、再比较、再执行：前一步返回什么，会改变后一步该做什么。ReAct 把这个过程写成交替出现的推理记录、行动和观测。推理记录整理目标与已知信息，行动指定外部操作，观测把实际结果送回模型。",
            "系统负责维持这条循环：把目标、工具说明和历史交给模型，读取它选择的行动，调用对应工具，再把返回值追加到上下文。下一轮模型据此决定继续查询、调整路线或提交结果。论文中的 Thought 是可见的任务推理记录；理解机制时，抓住决策与环境反馈之间的连接即可。"
          ],
          "plain": [
            "ReAct 的核心是循环：整理当前信息 → 选择行动 → 获取真实结果 → 重新判断。一次任务可以经历多轮。",
            "Action 由模型提出，Observation 由工具或环境返回。工具结果进入下一轮输入，才能影响后续行动。"
          ],
          "equation": {
            "latex": "a_t\\sim\\pi_\\theta(\\cdot\\mid x,h_t),\\quad h_{t+1}=h_t\\oplus(a_t,o_{t+1})",
            "plain": "策略根据任务 x 和历史 h 选择行动 a；将行动及真实观测 o 追加到历史。",
            "terms": [
              {
                "symbol": "x",
                "meaning": "任务目标"
              },
              {
                "symbol": "h_t",
                "meaning": "已经发生的交互历史"
              },
              {
                "symbol": "a_t, o_{t+1}",
                "meaning": "本轮行动及其实际返回"
              },
              {
                "symbol": "⊕",
                "meaning": "把新交互接入上下文"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"策略根据任务 x 和历史 h 选择行动 a；将行动及真实观测 o 追加到历史。\"><mrow><msub><mi>a</mi><mi>t</mi></msub><mi>~</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo>∣</mo><mi>x</mi><mo>,</mo><msub><mi>h</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>h</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>h</mi><mi>t</mi></msub><mo>⊕</mo><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo>,</mo><msub><mi>o</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "a_t\\sim\\pi_\\theta(\\cdot\\mid x,h_t),\\quad h_{t+1}=h_t\\oplus(a_t,o_{t+1})"
          }
        },
        {
          "title": "工具调用：语言指令怎样变成可执行操作？",
          "text": "工具名、参数、返回值和执行状态，构成模型与外部程序的接口。",
          "paragraphs": [
            "工具说明告诉模型能调用什么、参数各表示什么；模型生成工具名和参数，运行程序将它们解析并交给具体函数。调用结束后，程序把结果、状态和必要的错误信息送回。一次函数调用因此包含模型选择、程序执行和结果回传三个环节，工具名本身只是接口入口。",
            "参数的类型与单位决定程序怎样解释请求，调用标识让返回值对应到正确的行动。遇到空结果时，模型可以修改查询；遇到参数错误时，可以根据错误内容修正输入。Toolformer 研究怎样从数据学会调用时机和参数，ReAct 则给出把调用与后续判断连接起来的组织方式。"
          ],
          "plain": [
            "先把一次工具请求读成三个字段：调用哪个工具、传入什么参数、期待取得什么信息。",
            "运行程序执行请求并返回结果。模型读取结果后，选择下一步；整条链由上下文把它们接起来。"
          ],
          "equation": {
            "latex": "a_t=(\\mathrm{tool},\\mathrm{args}),\\qquad o_{t+1}=\\mathrm{Execute}(a_t)",
            "plain": "行动包含工具名和参数；执行器运行后产生观测。",
            "terms": [
              {
                "symbol": "tool, args",
                "meaning": "工具名称与结构化参数"
              },
              {
                "symbol": "Execute",
                "meaning": "实际运行工具的程序"
              },
              {
                "symbol": "o_{t+1}",
                "meaning": "执行结果与状态"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"行动包含工具名和参数；执行器运行后产生观测。\"><mrow><msub><mi>a</mi><mi>t</mi></msub><mo>=</mo><mo stretchy=\"false\">(</mo><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">l</mi></mrow><mo>,</mo><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">g</mi><mi mathvariant=\"normal\">s</mi></mrow><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>o</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><mrow><mi mathvariant=\"normal\">E</mi><mi mathvariant=\"normal\">x</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">u</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">e</mi></mrow><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "a_t=(\\mathrm{tool},\\mathrm{args}),\\qquad o_{t+1}=\\mathrm{Execute}(a_t)"
          }
        },
        {
          "title": "规划、反思与搜索：分别改变了循环的哪一部分？",
          "text": "规划安排子目标，反思保存改进建议，搜索比较多条候选行动路径。",
          "paragraphs": [
            "规划先把目标拆成具有依赖关系的子目标：有的步骤可以分别推进，有的必须等前一步结果。执行期间，新反馈会改变可用信息，计划也随之更新。判断一个计划是否有用，要看每个子目标需要什么输入、产生什么结果，以及后续步骤怎样使用它。",
            "Reflexion 在一次尝试结束后整理经验，把改进建议带入下一次尝试。LATS 则在搜索过程中保留多条候选路径，比较它们的价值并继续扩展。前者主要改变跨尝试的记忆，后者增加当前决策的搜索计算。两种方法都依赖反馈；评价时同时记录任务完成、调用次数和耗时，才能理解这些额外步骤的作用。"
          ],
          "plain": [
            "规划回答步骤之间如何依赖；反思回答下次尝试怎样调整；搜索回答当前几条路线该优先探索哪条。",
            "增加尝试会增加执行成本。把成功率、工具次数和时间一起看，才能比较不同组织方式。"
          ],
          "equation": {
            "latex": "J=\\mathbb E[R]-\\lambda\\mathbb E[C]",
            "plain": "一种系统设计视角：综合任务回报 R 与资源成本 C；λ 表示成本权重。",
            "terms": [
              {
                "symbol": "R",
                "meaning": "任务完成质量或成功奖励"
              },
              {
                "symbol": "C",
                "meaning": "调用、时间或计算成本"
              },
              {
                "symbol": "λ",
                "meaning": "系统设计中用于平衡资源成本与任务效果的权重"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"一种系统设计视角：综合任务回报 R 与资源成本 C；λ 表示成本权重。\"><mrow><mi>J</mi><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mo stretchy=\"false\">[</mo><mi>R</mi><mo stretchy=\"false\">]</mo><mo>−</mo><mi>λ</mi><mi mathvariant=\"double-struck\">E</mi><mo stretchy=\"false\">[</mo><mi>C</mi><mo stretchy=\"false\">]</mo></mrow></math>",
            "mathmlSource": "J=\\mathbb E[R]-\\lambda\\mathbb E[C]"
          }
        }
      ],
      "diagram": [
        {
          "label": "模型选择行动",
          "text": "目标与上下文共同决定下一步"
        },
        {
          "label": "工具取得观测",
          "text": "执行程序产生真实反馈"
        },
        {
          "label": "更新后再决策",
          "text": "继续行动或提交结果"
        }
      ],
      "connections": [
        "llm-rag-tools",
        "llm-agent-memory",
        "llm-post-training"
      ],
      "sources": [
        {
          "title": "ReAct · 原论文",
          "url": "https://arxiv.org/abs/2210.03629",
          "focus": "交替生成推理与行动，接收环境观测；§2 方法、§3–4 问答与交互任务"
        },
        {
          "title": "Toolformer · 原论文",
          "url": "https://arxiv.org/abs/2302.04761",
          "focus": "§2 候选调用、执行、损失筛选与语言模型微调"
        },
        {
          "title": "LATS · 原论文",
          "url": "https://arxiv.org/abs/2310.04406",
          "focus": "§3 选择、扩展、评估、模拟与回传；基于环境反馈的搜索"
        }
      ],
      "figures": [
        {
          "id": "react",
          "paperTitle": "ReAct: Synergizing Reasoning and Acting in Language Models",
          "authors": "Shunyu Yao 等",
          "year": 2022,
          "version": "arXiv v3，2023-03-10；初稿 2022-10-06",
          "figure": "Figure 1",
          "page": 2,
          "alt": "ReAct 原图：上半部分比较直接回答、思维链、只行动和推理行动交替；右侧通过 Thought、Act、Obs 反复调用搜索并利用返回结果。下半部分展示环境观测推动下一步行动。",
          "reading": [
            "先看右上角：Thought 确定下一步要补什么信息，Act 发出搜索指令，Obs 接收工具返回的事实。",
            "沿右上角向下读：第一次检索名称未命中，新的观察让模型改用 Front Row (software)，再继续查询。",
            "再看右下角：拿到物体后重新规划，把下一步操作接到当前环境状态上。每次观察都成为下一轮输入。"
          ],
          "context": "Figure 1 同时展示问答和交互环境中的 ReAct 循环；图中的文字是论文公开示例轨迹。",
          "sourceUrl": "https://arxiv.org/pdf/2210.03629v3",
          "file": "react.png",
          "src": "./assets/papers/react.png",
          "guideIds": [
            "llm-agent-foundations"
          ],
          "sourceType": "原论文图截取",
          "width": 2401,
          "height": 1980
        },
        {
          "id": "toolformer",
          "paperTitle": "Toolformer: Language Models Can Teach Themselves to Use Tools",
          "authors": "Timo Schick 等",
          "year": 2023,
          "version": "arXiv v1，2023-02-09",
          "figure": "Figure 2",
          "page": 2,
          "alt": "Toolformer 原图：从普通语言模型语料中采样 API 调用，执行后按后续文本预测损失筛选，再把有帮助的调用插回训练语料。",
          "reading": [
            "从左向右看：普通文本先生成多个候选 API 调用，候选可以发生在文本的不同位置。",
            "看中间返回值：调用真正执行后，模型得到 Steel City 或 United States 等结果。",
            "看绿红两行：根据后续词预测损失的改善筛选调用；保留的调用和结果插回文本，用来微调模型。"
          ],
          "context": "Figure 2 描绘训练数据构建过程，连接“生成候选—执行—筛选—微调”四个环节。",
          "sourceUrl": "https://arxiv.org/pdf/2302.04761v1",
          "file": "toolformer.png",
          "src": "./assets/papers/toolformer.png",
          "guideIds": [
            "llm-agent-foundations"
          ],
          "sourceType": "原论文图截取",
          "width": 2201,
          "height": 476
        },
        {
          "id": "reflexion",
          "paperTitle": "Reflexion: Language Agents with Verbal Reinforcement Learning",
          "authors": "Noah Shinn 等",
          "year": 2023,
          "version": "arXiv v4，2023-10-10",
          "figure": "Figure 2(a)",
          "page": 4,
          "alt": "Reflexion 原图：Actor 与环境交互生成轨迹，Evaluator 评价轨迹，Self-reflection 根据反馈形成文字经验，写入长期记忆并供下一次尝试使用。",
          "reading": [
            "从右下 Actor 开始：执行动作，环境返回观察和奖励，这一轮的经过写进 Trajectory。",
            "沿左侧向上看：Evaluator 评价轨迹，Self-reflection 综合评价与外部反馈，提炼下一次可用的经验。",
            "沿右侧向下看：经验保存为文字记忆，再作为上下文送回 Actor；一次尝试的结果由此影响下一次尝试。"
          ],
          "context": "截取 Figure 2 的架构子图 (a)。文字经验通过上下文进入后续尝试；图右侧伪代码未纳入裁图。",
          "sourceUrl": "https://arxiv.org/pdf/2303.11366v4",
          "file": "reflexion.png",
          "src": "./assets/papers/reflexion.png",
          "guideIds": [
            "llm-agent-foundations"
          ],
          "sourceType": "原论文图截取",
          "width": 1801,
          "height": 1603
        },
        {
          "id": "lats",
          "paperTitle": "Language Agent Tree Search Unifies Reasoning Acting and Planning in Language Models",
          "authors": "Andy Zhou 等",
          "year": 2023,
          "version": "arXiv v3，2024-06-06；初稿 2023-10-06",
          "figure": "Figure 2",
          "page": 5,
          "alt": "LATS 原图：选择、扩展、评估、模拟、回传与反思六种操作，在候选行动树中反复搜索并利用环境结果更新路径价值。",
          "reading": [
            "先看前三列：选择一个待探索状态，生成多个候选动作，再用语言模型评估新状态。",
            "看中间 Simulation：从候选分支继续与环境交互，到达任务结束状态，取得这条路径的结果。",
            "看最后两列：把结果向前回传以更新路径分数；失败时生成反思，为下一轮搜索提供上下文。"
          ],
          "context": "Figure 2 按顺序展示 LATS 的六个搜索操作，树节点表示行动后对应的状态。",
          "sourceUrl": "https://arxiv.org/pdf/2310.04406v3",
          "file": "lats.png",
          "src": "./assets/papers/lats.png",
          "guideIds": [
            "llm-agent-foundations"
          ],
          "sourceType": "原论文图截取",
          "width": 2201,
          "height": 752
        }
      ],
      "diagrams": [
        {
          "id": "agent-react-loop",
          "file": "agent-react-loop.svg",
          "guideId": "llm-agent-foundations",
          "sectionIndex": 0,
          "title": "ReAct：行动取得观测，观测改变行动",
          "caption": "绿色箭头表示信息流：模型提出请求，运行程序执行，真实结果回到下一轮输入。",
          "alt": "四节点闭环分别表示模型决策、行动请求、工具执行和上下文更新。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/agent-react-loop.svg"
        },
        {
          "id": "agent-tool-training",
          "file": "agent-tool-training.svg",
          "guideId": "llm-agent-foundations",
          "sectionIndex": 1,
          "title": "工具能力：从数据筛选到实际执行",
          "caption": "上排改变模型参数，下排使用已学到的参数。工具执行在两条流程中都提供实际返回。",
          "alt": "上下两条各含三个节点的数据流，连接候选调用、损失筛选、微调与运行时工具使用。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/agent-tool-training.svg"
        }
      ],
      "flow": {
        "title": "ReAct 的一次循环：谁在产生哪部分信息？",
        "steps": [
          {
            "label": "整理当前信息",
            "input": "任务、工具说明与已有交互",
            "operation": "模型根据目标和已有观测判断缺少什么信息、下一步要完成什么。原论文用交替出现的推理记录与行动组织这个过程。",
            "output": "下一步行动的依据"
          },
          {
            "label": "选择行动",
            "input": "当前判断与可用工具",
            "operation": "输出工具名称与参数，或者选择结束并提交结果。一次行动只规定本轮请求；后续选择还会读取实际返回。",
            "output": "可执行的工具请求或最终结果"
          },
          {
            "label": "执行并观察",
            "input": "工具请求",
            "operation": "运行程序调用工具，取得数据、执行状态或错误反馈。它把这些实际结果作为 Observation 返回给模型。",
            "output": "本轮真实观测"
          },
          {
            "label": "更新后再判断",
            "input": "行动与对应观测",
            "operation": "将这轮交互加入工作上下文，更新任务状态。模型据此选择继续探索、修改计划或结束任务，进入下一轮循环。",
            "output": "更新后的上下文与下一次决策"
          }
        ],
        "caption": "行动和观测成对进入历史；环境反馈决定下一轮能依据哪些事实。"
      },
      "agentTopic": true,
      "readings": {
        "title": "从一次反馈循环，走到经验与搜索",
        "intro": "四篇基础工作分别解释行动循环、调用学习、反思记忆和树搜索。点击论文名可直接展开精读。",
        "overview": {
          "columns": [
            "论文",
            "研究方向",
            "改变的机制"
          ],
          "rows": [
            [
              "ReAct",
              "交互循环",
              "推理与行动交替，工具反馈进入下一次决策"
            ],
            [
              "Toolformer",
              "工具学习",
              "执行候选调用，用预测损失筛选后再微调"
            ],
            [
              "Reflexion",
              "跨尝试适应",
              "把评估提炼成经验，更新下一次尝试的上下文"
            ],
            [
              "LATS",
              "行动规划",
              "用树搜索选择、扩展和评估候选路径"
            ]
          ]
        },
        "lessons": [
          {
            "id": "react",
            "title": "ReAct：让下一步行动由真实反馈决定",
            "kicker": "2022.10 · ICLR 2023 · Agent 的基本循环",
            "figureId": "react",
            "summary": "ReAct 把任务分析、工具行动和外部反馈串成循环。抓住三种信息的来源，就能读懂 Agent 怎样选择下一步、修正计划并结束任务。",
            "specs": {
              "columns": [
                "环节",
                "信息从哪里来、交给谁"
              ],
              "rows": [
                [
                  "上下文",
                  "任务要求、工具说明、已执行动作和已返回观察，作为本轮模型输入"
                ],
                [
                  "Thought",
                  "模型生成的任务分析：整理现有证据、提出下一步意图"
                ],
                [
                  "Action",
                  "模型给出的可执行指令，由运行时解析并交给具体工具"
                ],
                [
                  "Observation",
                  "工具或环境的真实返回，写回上下文供下一轮使用"
                ],
                [
                  "结束",
                  "原论文问答环境使用 Finish[answer]；运行时收到结束动作后返回答案"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "读取任务状态",
                "input": "目标 + 工具说明 + 交互历史",
                "output": "模型确定当前缺少的信息"
              },
              {
                "label": "生成下一步",
                "input": "当前上下文",
                "output": "任务分析 + 工具名与参数，或结束动作"
              },
              {
                "label": "执行工具",
                "input": "结构化行动",
                "output": "运行时调用工具，取得结果或错误信息"
              },
              {
                "label": "回写观察",
                "input": "外部返回",
                "output": "追加到历史，再判断下一步；完成时结束"
              }
            ],
            "sections": [
              {
                "title": "先分清：谁提出行动，谁返回事实",
                "paragraphs": [
                  "ReAct 的全称是 Reasoning + Acting。Thought 用语言组织任务；Action 表达一次外部操作；Observation 记录操作后的反馈。原论文把这三类内容交错放进轨迹，模型每一轮都能利用最新观察调整后续行动。",
                  "读数据流时给它们标上来源：任务分析和调用参数来自模型，查询结果来自工具，执行状态来自运行时。一次搜索指令只表示准备查什么；搜索完成后返回的网页内容，才成为后续判断的新材料。"
                ]
              },
              {
                "title": "一次调用之间，运行时做了什么",
                "paragraphs": [
                  "模型输出动作后，外层程序取出工具名和参数，执行对应函数，再把结果追加到历史。作者的问答环境提供 Search、Lookup 和 Finish：搜索定位页面，查找读取页内相关内容，结束动作提交答案。工具也可能返回空结果或格式错误，这些反馈同样会进入下一轮。",
                  "因此，Agent 的状态至少要能回答三个问题：已经做过什么、实际得到什么、还缺少什么。保留调用与返回的对应关系，便能追踪每条结论使用了哪一次观察，也能看清一次失败后参数是否发生了合理调整。"
                ]
              },
              {
                "title": "反馈为什么能改变执行路线",
                "paragraphs": [
                  "固定工作流的主要分支由程序预先安排；ReAct 将下一步动作的选择交给模型，让选择依赖当前历史。两次相同的初始任务，如果工具返回不同内容，后续路径可以不同。这种按观察继续决策的能力，就是循环中的关键。",
                  "理解它可以盯住两轮之间的变化：上轮观察补齐了哪个信息缺口？本轮动作针对哪个剩余缺口？如果动作持续重复，可以检查返回是否进入上下文、目标是否仍然明确，以及模型是否已经取得足够材料来结束。"
                ]
              },
              {
                "title": "提示与训练，改变的是不同层次",
                "paragraphs": [
                  "论文主要使用少量完整轨迹示范来提示一个冻结模型：示范写进上下文，模型参数保持固定。作者也研究了用成功的 ReAct 轨迹微调较小模型，让这种交互方式进入参数。提示决定这次任务提供什么示范；微调积累跨任务的行为能力。",
                  "原论文在需要密集推理的任务里交替生成分析与动作，在较长行动任务里允许分析稀疏出现。阅读实现时，可以关注必要的状态整理和下一步决策；不同系统可以用自己的消息格式表达这些信息。"
                ]
              },
              {
                "title": "把一次循环读到结束",
                "paragraphs": [
                  "从目标开始，沿着“模型选择→工具执行→观察回写”绕一圈，再找结束分支。完成判断需要对照任务要求：必要证据是否收齐、要求的操作是否执行、结果是否可以交付。停止动作和运行预算共同决定这次运行何时退出。",
                  "看一份 Agent 日志时，先折叠长文本，只保留目标、工具参数、返回摘要和结束状态。这四项能帮助你定位问题发生在信息选择、接口执行、观察利用，还是完成判断这一环。"
                ]
              }
            ],
            "takeaway": "ReAct 的核心关系是：模型选择行动，运行时执行行动，真实观察更新下一轮上下文。提示示范和轨迹微调都可以帮助模型学会使用这条循环。",
            "sources": [
              {
                "title": "ReAct · 原论文",
                "url": "https://arxiv.org/abs/2210.03629",
                "focus": "§2 交错轨迹与稀疏分析；§3 问答动作空间；Figure 1"
              },
              {
                "title": "ReAct · 作者项目页",
                "url": "https://react-lm.github.io/",
                "focus": "任务轨迹、提示方法与微调结果的对应关系"
              },
              {
                "title": "Google Research · 作者讲解",
                "url": "https://research.google/blog/react-synergizing-reasoning-and-acting-in-language-models/",
                "focus": "Prompting 与 Fine-tuning 分别怎样改变任务行为"
              },
              {
                "title": "ReAct · 官方环境代码",
                "url": "https://github.com/ysymyth/ReAct/blob/master/wikienv.py",
                "focus": "step 如何执行 search、lookup、finish，并返回 observation 与 done"
              }
            ]
          },
          {
            "id": "toolformer",
            "title": "Toolformer：让调用时机从数据里学出来",
            "kicker": "2023.02 · NeurIPS 2023 · 工具使用的自监督训练",
            "figureId": "toolformer",
            "summary": "工具接口说明怎样调用；Toolformer 研究怎样从普通文本中造出训练信号，让模型学会何时调用、选择什么工具，以及怎样利用返回。",
            "specs": {
              "columns": [
                "部分",
                "承担的作用"
              ],
              "rows": [
                [
                  "原始材料",
                  "普通文本与少量 API 调用示范，用来产生候选调用"
                ],
                [
                  "候选",
                  "调用位置、工具名称和参数；一个位置可以尝试不同候选"
                ],
                [
                  "筛选信号",
                  "工具返回是否降低后续文本的预测损失"
                ],
                [
                  "训练对象",
                  "把保留的调用插入文本，再用语言建模目标微调模型"
                ],
                [
                  "实机调用",
                  "模型生成调用；运行时执行并插入返回，再恢复生成"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "采样候选调用",
                "input": "原始文本 + 少量工具示范",
                "output": "候选位置、工具名和参数"
              },
              {
                "label": "执行候选",
                "input": "每个候选 API 调用",
                "output": "与调用对应的外部返回"
              },
              {
                "label": "检验返回价值",
                "input": "同一段后续文本 + 不同上下文",
                "output": "保留能充分降低预测损失的调用"
              },
              {
                "label": "构造训练文本",
                "input": "保留调用及其返回 + 原文",
                "output": "微调模型，学习调用位置与参数"
              }
            ],
            "sections": [
              {
                "title": "工具格式与调用策略，各自解决什么",
                "paragraphs": [
                  "工具名、参数类型和返回结构组成接口约定；它让程序知道一条调用怎样执行。调用策略还要决定当前是否值得查询、应当查什么，以及结果回来后怎样继续。这些决策需要结合正在处理的文本。",
                  "Toolformer 为每个 API 提供少量示范，让模型在普通文本中提出候选调用，再真正执行这些候选。这样，一段训练材料同时拥有原文、准备获取的信息和实际返回，接下来就能衡量这次查询是否有帮助。"
                ]
              },
              {
                "title": "用后续预测损失判断信息是否有用",
                "paragraphs": [
                  "语言模型给真实下一个 token 的概率越高，交叉熵损失越低。把一条工具返回放入上下文后，如果原文接下来的内容更容易预测，就得到了一个可计算的信息价值信号。这里要比较同一段文本，让变化主要来自新增信息。",
                  "论文的筛选比较三种条件：提供调用及返回、只提供调用、完全不提供调用。取后两者中较低的损失作为基线；完整返回还要让损失降低到设定门槛以上，调用才被保留。这样可以分开考察“提出这个问题”的提示作用与“取得答案”的作用。"
                ]
              },
              {
                "title": "筛选后的数据怎样教会调用时机",
                "paragraphs": [
                  "保留下来的调用连同返回被插回原文，形成增强文本，再进行语言模型微调。工具调用出现在信息最有用的位置，模型便能从相邻上下文学习何时开始调用、怎样填写参数，以及拿到结果后怎样续写。",
                  "可以把训练目标拆成两个观察点：调用前的上下文是否足以提出问题，调用后的返回是否支持后续内容。前者关系到部署时能否发起合理请求，后者关系到请求是否值得执行。接口格式正确、参数相关、结果有用，是三个不同的质量维度。"
                ]
              },
              {
                "title": "部署时，生成与执行在接口处交接",
                "paragraphs": [
                  "推理时，模型生成到表示等待 API 返回的标记，运行时暂停生成、执行工具，把返回及结束标记插入上下文，然后继续生成。返回值由实际工具提供；模型负责提出调用并利用结果。原论文训练采用标准语言建模目标。",
                  "看一段工具轨迹，可以为每段文本标记“模型生成”或“工具提供”。这个来源划分会直接影响程序如何恢复生成、怎样记录失败，以及训练时如何定义各类 token 的学习目标。观察数据进入上下文和哪些 token 计算损失，是两项需要分别查看的实现设置。"
                ]
              },
              {
                "title": "从这篇论文读向今天的 Agent 训练",
                "paragraphs": [
                  "Toolformer 给出了一条清楚的研究思路：先产生行为候选，再用可计算的信号筛选，最后让模型学习留下的行为。读新的工具使用论文时，可以沿这三步问：候选从哪里来，评分衡量什么，参数更新学习什么？",
                  "后续文本的预测损失衡量局部信息价值；整段任务的完成结果衡量多步行为的最终效果。把评分作用的范围标出来，就能理解为什么长任务还会研究轨迹奖励、错误恢复和跨步骤信用分配，也能把工具学习与 Agent 强化学习接起来。"
                ]
              }
            ],
            "takeaway": "Toolformer 把工具使用写进训练数据：候选调用经过真实执行，再由后续预测损失筛选。接口描述定义调用格式，训练数据提供调用时机与用途。",
            "sources": [
              {
                "title": "Toolformer · NeurIPS 原论文",
                "url": "https://papers.nips.cc/paper_files/paper/2023/file/d842425e4bf79ba039352da0f658a906-Paper-Conference.pdf",
                "focus": "§2 采样、执行、损失筛选与微调；Figure 2 数据生成流程"
              },
              {
                "title": "Toolformer · arXiv 论文与附录",
                "url": "https://arxiv.org/abs/2302.04761",
                "focus": "Appendix A 工具采样设置；Appendix B 训练设置"
              },
              {
                "title": "Meta AI · 研究页面",
                "url": "https://ai.meta.com/research/publications/toolformer-language-models-can-teach-themselves-to-use-tools/",
                "focus": "使用少量 API 示例，自监督学习调用时机、参数和结果利用"
              }
            ]
          },
          {
            "id": "reflexion",
            "figureId": "reflexion",
            "title": "Reflexion：把一次失败变成下次可用的经验",
            "kicker": "2023.03 · 跨轮反思 · NeurIPS 2023",
            "summary": "ReAct 管一次尝试中的行动与反馈；Reflexion 再加一层跨尝试循环：评估结果，提炼行动经验，带着这段记忆重新尝试。",
            "specs": {
              "columns": [
                "接口",
                "工作方式"
              ],
              "rows": [
                [
                  "行动器 Actor",
                  "读取任务、当前轨迹与已有经验；产生下一步行动或答案"
                ],
                [
                  "评估器 Evaluator",
                  "把完整尝试映射为成功信号或分数；可来自环境规则、测试或模型评估"
                ],
                [
                  "反思器 Self-reflection",
                  "结合轨迹和评估，生成面向下一次尝试的简短行动建议"
                ],
                [
                  "记忆",
                  "当轮轨迹保存过程细节；经验缓冲保存跨轮反思"
                ],
                [
                  "更新位置",
                  "改变下一次输入上下文，基础语言模型的权重保持固定"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "完成一轮",
                "input": "任务 + 当前观察 + 历史经验",
                "output": "行动轨迹与结果"
              },
              {
                "label": "获得评估",
                "input": "轨迹 + 测试或环境反馈",
                "output": "成功状态与失败证据"
              },
              {
                "label": "提炼经验",
                "input": "轨迹 + 反馈 + 旧经验",
                "output": "原因判断与下一步策略"
              },
              {
                "label": "再次尝试",
                "input": "恢复任务状态 + 更新后的经验",
                "output": "新的行动轨迹，进入下一轮"
              }
            ],
            "sections": [
              {
                "title": "两层循环，各自解决什么问题",
                "paragraphs": [
                  "内层处理“现在该做什么”：执行一个动作，读回观察，再继续。外层处理“下一次怎样改”：一次尝试结束后，评估整条轨迹，把关键经验送回行动器。Reflexion 的行动器可以采用 ReAct，因此两者能够直接组合。",
                  "可以把这两层看成两个时钟。工具返回一次结果，内层走一步；一轮任务结束并留下反思，外层才走一步。区分时钟，就能分清眼前的新证据与过去尝试留下的经验。"
                ]
              },
              {
                "title": "三个角色，把反馈变成决策依据",
                "paragraphs": [
                  "Actor 负责执行；Evaluator 负责判断结果；Self-reflection 负责把轨迹和评估整理成建议。三个角色是功能分工，可以共享底层模型，评估也可以由规则或测试执行器承担。",
                  "理解接口时，先问评估器实际看到了什么。测试执行器给出通过、报错和失败输入；规则评估器检查目标条件；模型评估器根据给定证据判断。反思能形成多具体的建议，取决于传入了哪些可定位的反馈。"
                ]
              },
              {
                "title": "怎样的反思能够改变下一次行动",
                "paragraphs": [
                  "官方 ALFWorld 实现把任务日志与已有计划交给反思器，要求它分析先前的行动路线，再写出针对失误的新计划。反思的输出重点是接下来怎么行动。",
                  "把经验组织为三个问题会更清楚：哪条观察揭示了偏差？此前哪个判断因此需要更新？下一次应在何时检查、选择或执行哪一步？这是一种便于实现的整理方式，能让经验直接关联到可观察条件与可执行动作。"
                ]
              },
              {
                "title": "当前轨迹与跨轮记忆，保存不同的信息",
                "paragraphs": [
                  "当前轨迹承载具体动作和观察，反思记忆承载跨轮策略。官方问答代码分别实现保存上一轮轨迹、只保存反思、以及同时保存两者，便于比较原始过程与提炼经验的作用。",
                  "下一轮开始时，任务环境恢复到相应起点，经验继续保留。工程上可以把记忆条目连到原始证据，并保留适用任务与形成时间；这样压缩上下文后，仍能追溯建议是怎样得出的。"
                ]
              },
              {
                "title": "能力变化发生在上下文里",
                "paragraphs": [
                  "固定模型收到不同的经验上下文，会形成不同的后续行动分布。这就是 Reflexion 在尝试间适应的主要路径。它与使用奖励更新模型参数形成两条不同的改进路径：一条更新输入记忆，一条更新权重。",
                  "比较效果时，应同时记录总尝试次数、工具调用和 token 消耗，再观察成功率如何随预算变化。再去掉反思、只保留重试，就能进一步判断收益来自更多尝试，还是来自被提炼并复用的经验。"
                ]
              }
            ],
            "takeaway": "Reflexion 的关键接口是“轨迹与反馈 → 可执行经验 → 下一轮上下文”。先理解经验怎样改变行动，再讨论记忆保存多长、何时检索。",
            "sources": [
              {
                "title": "Reflexion · 原论文 v4",
                "url": "https://arxiv.org/html/2303.11366v4",
                "focus": "§3 三个角色与跨轮记忆；Figure 2 展示循环；首发 2023-03-20"
              },
              {
                "title": "官方实现 · 反思生成",
                "url": "https://github.com/noahshinn/reflexion/blob/main/alfworld_runs/generate_reflections.py",
                "focus": "任务日志、已有计划与新反思如何连接"
              },
              {
                "title": "官方实现 · 问答记忆策略",
                "url": "https://github.com/noahshinn/reflexion/blob/main/hotpotqa_runs/agents.py",
                "focus": "LAST_ATTEMPT、REFLEXION 及组合策略的接口"
              },
              {
                "title": "官方仓库 · 实验与日志",
                "url": "https://github.com/noahshinn/reflexion",
                "focus": "决策、问答和编程实验的组织与结果日志"
              }
            ]
          },
          {
            "id": "lats",
            "figureId": "lats",
            "title": "LATS：让 Agent 在多条行动路线之间搜索",
            "kicker": "2023.10 · 规划与搜索 · ICML 2024",
            "summary": "把一条 ReAct 轨迹展开成搜索树：保留多种候选行动，用环境结果评估路线，再把搜索预算分配给更有希望的分支。",
            "specs": {
              "columns": [
                "接口",
                "工作方式"
              ],
              "rows": [
                [
                  "节点状态",
                  "任务输入 + 到当前节点为止的行动与观察历史"
                ],
                [
                  "候选生成",
                  "语言模型在一个节点提出多个后续行动"
                ],
                [
                  "中间估值",
                  "模型对当前状态的评分，与同状态下候选的一致性信号结合"
                ],
                [
                  "终局反馈",
                  "环境或任务检查器返回结果，用于回传更新树中统计量"
                ],
                [
                  "搜索预算",
                  "扩展候选数 n、轨迹次数 K、深度限制及每次评估调用共同决定成本"
                ],
                [
                  "环境条件",
                  "各分支能从对应状态继续执行，支持恢复或重放"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "选择与扩展",
                "input": "已有搜索树 + 节点统计",
                "output": "待探索节点及多个候选动作"
              },
              {
                "label": "交互与估值",
                "input": "候选动作 + 对应环境状态",
                "output": "实际观察与候选评分"
              },
              {
                "label": "向前试走",
                "input": "高价值候选 + 剩余预算",
                "output": "终止结果与轨迹回报"
              },
              {
                "label": "回传与反思",
                "input": "结果 + 经过的节点 + 失败轨迹",
                "output": "更新访问统计和经验，开始下一次搜索"
              }
            ],
            "sections": [
              {
                "title": "树里保存的是什么",
                "paragraphs": [
                  "一个节点表示目前走到哪里：原始任务、已执行的动作、环境返回的观察。连接到子节点的边表示下一步动作。多个子节点保留了从同一位置继续前进的不同路线。",
                  "这让“改变计划”有了明确位置：系统可以回到某个分叉点，沿另一条边继续。共享前缀也使搜索过程可复用已经取得的观察；搜索树承担了候选路线与结果记录的组织工作。"
                ]
              },
              {
                "title": "选择、扩展、评估如何分工",
                "paragraphs": [
                  "LATS 用 UCT 选择值得继续探索的节点。它把已有价值与探索奖励相加：价值高的分支值得继续，访问较少的分支也获得试探机会。随后模型生成多个动作，环境返回观察，再对新节点估值。",
                  "理解探索奖励，可以想象两条路线：一条已被试过很多次，另一条只试过一次。样本较少的路线还存在较大不确定性，额外的探索项就给它一次补充证据的机会。探索权重控制这种倾向的强弱。"
                ]
              },
              {
                "title": "中间评分与终局回报，作用不同",
                "paragraphs": [
                  "中间评分帮助挑选下一步。论文把模型评分与候选自一致性结合，再沿高价值候选继续试走，直到得到终止结果。任务成功由相应环境的检查机制判定。",
                  "终局回报沿已走过的路径向上更新访问次数和价值统计；失败轨迹还会生成反思，供后续生成与估值参考。这里的回传更新的是搜索树统计。一次成功可以支持整条路径上的选择，一次失败也会降低继续投入该路线的吸引力。"
                ]
              },
              {
                "title": "回到旧节点，需要恢复哪些状态",
                "paragraphs": [
                  "论文研究的决策环境支持在尝试之间回退。对于纯文本推理，恢复节点可以通过恢复对应上下文完成；调用外部工具的系统还要恢复环境本身。两者共同决定分支是否从同一个起点出发。",
                  "实现这类搜索时，可以把节点分成两部分：模型可读的历史，以及环境可恢复的状态标识。文件修改、页面选项或模拟器变量都属于后者。恢复快照，或从起点重放确定的动作序列，才能让后续观察与所选择的分支一致。"
                ]
              },
              {
                "title": "预算决定树能看多宽、多深",
                "paragraphs": [
                  "官方代码把候选生成次数、状态评估次数和最大轨迹次数分别作为参数。更宽的扩展增加同一步的选择；更深的轨迹让搜索看到更远的后果；更多轨迹让系统有机会重新分配探索。",
                  "可以按“每条轨迹 × 每步候选 × 生成与评估调用”粗估主要模型开销，再加入环境调用和恢复成本。比较规划方法时，同时看完成率、总调用与时延，才能判断额外搜索具体换来了多少收益。"
                ]
              }
            ],
            "takeaway": "LATS 把下一步选择变成预算分配：用中间估值引导探索，用真实结果修正树中统计，并让每个分支对应可恢复的环境状态。",
            "sources": [
              {
                "title": "LATS · 原论文 v3",
                "url": "https://arxiv.org/html/2310.04406v3",
                "focus": "§3–4 搜索树、UCT 与六个操作；附录 A 的预算与伪代码；首发 2023-10-06"
              },
              {
                "title": "LATS · ICML 2024 论文记录",
                "url": "https://proceedings.mlr.press/v235/zhou24r.html",
                "focus": "正式发表版本与论文元数据"
              },
              {
                "title": "LATS · 官方代码与参数",
                "url": "https://github.com/andyz245/LanguageAgentTreeSearch",
                "focus": "n_generate_sample、n_evaluate_sample 与 iterations 的含义"
              },
              {
                "title": "UCT · 原论文",
                "url": "https://people.eecs.berkeley.edu/~russell/classes/cs294/s11/readings/Kocsis%2BSzepesvari:2006.pdf",
                "focus": "搜索基础：价值估计、访问次数与探索奖励怎样分配采样预算"
              }
            ]
          }
        ]
      },
      "comparison": {
        "headers": [
          "层次",
          "保存或改变什么",
          "代表工作"
        ],
        "rows": [
          [
            "运行时循环",
            "行动与真实观测组成的当前上下文",
            "ReAct"
          ],
          [
            "模型参数",
            "从训练数据积累调用能力",
            "Toolformer"
          ],
          [
            "跨尝试记忆",
            "本轮失败后留下的改进建议",
            "Reflexion"
          ],
          [
            "搜索状态",
            "候选路径、访问次数与价值统计",
            "LATS"
          ]
        ]
      }
    }
  },
  {
    "id": "llm-rag-tools",
    "category": "llm",
    "track": "foundation",
    "title": "把资料变成可追溯的回答：RAG 与工具调用",
    "subtitle": "本地检索、证据引用、结构化接口与评估",
    "lead": "给模型接资料库，需要把问题、检索片段、回答与引用连成可检查的链条。先用几十行代码建立一个本地检索与抽取基线，再逐步替换检索器和生成器，便能看清每次改动究竟改善了哪里。",
    "level": "基础实作",
    "prerequisites": "Python、矩阵乘法、概率与梯度的基本概念",
    "objectives": [
      "1. RAG 的证据从哪里进入模型",
      "2. 先运行一个不依赖 API 的检索闭环",
      "3. 引用存在、引用正确、答案正确是三个检查",
      "4. 工具调用是一份待执行的结构化请求",
      "5. 接成一个机器人资料助手"
    ],
    "sections": [
      {
        "title": "1. RAG 的证据从哪里进入模型",
        "paragraphs": [
          "RAG 的典型流程是：文档切块→建立索引→问题检索→把候选片段放进上下文→生成带引用的回答。检索阶段提供本次问题需要的外部知识；模型权重不必因为资料新增而重新训练。",
          "先保存稳定的 document_id、标题、来源 URL、章节、更新时间和 chunk_id。按段落与小节边界切块，比机械地把一句话切成两半更容易保留证据。跨段推导需要相邻上下文，可在召回后补充前后片段。",
          "例子把机器人学与 LoRA 的四段短说明作为资料。显式空格分词让每个检索分数都能解释：问题包含“相机、标定、内参”，D1 同时命中三词，D4 只命中其中两词。"
        ]
      },
      {
        "title": "2. 先运行一个不依赖 API 的检索闭环",
        "paragraphs": [
          "TF-IDF 给常见词较小权重、稀有词较大权重，再用归一化向量的点积计算余弦相似度。代码把检索、结构化调用、抽取回答、引用检查和三个查询的 Recall@1 放在一起。Python 标准库即可运行。",
          "这里的回答生成使用原文抽取，方便先排查检索问题。接入语言模型时，提供问题与带 ID 的 hits，让模型输出 answer 与 citations；其余检索和验证逻辑可原样保留。"
        ],
        "code": "from collections import Counter\nfrom math import log, sqrt\nimport json\n# 空格用于显式分词；text 是将被引用的原始片段\ncorpus = [\n    {\"id\":\"D1\", \"terms\":\"相机 标定 内参 棋盘格 重投影\", \"text\":\"内参标定用多张不同姿态的棋盘格图像拟合相机模型。\"},\n    {\"id\":\"D2\", \"terms\":\"机械臂 逆运动学 IK 关节 末端\", \"text\":\"逆运动学根据目标末端位姿求解关节变量。\"},\n    {\"id\":\"D3\", \"terms\":\"模型 微调 LoRA 低秩 参数\", \"text\":\"LoRA 冻结基础权重并训练低秩权重增量。\"},\n    {\"id\":\"D4\", \"terms\":\"相机 手眼 标定 外参 机械臂\", \"text\":\"手眼标定求相机坐标系与机械臂相关坐标系之间的刚体变换。\"}\n]\nvocab = sorted(set(\" \".join(d[\"terms\"] for d in corpus).split()))\nidf = {w: log((1+len(corpus))/(1+sum(w in d[\"terms\"].split() for d in corpus)))+1 for w in vocab}\ndef vector(text):\n    c = Counter(text.split())\n    v = [c[w]*idf[w] for w in vocab]\n    norm = sqrt(sum(x*x for x in v)) or 1.0\n    return [x/norm for x in v]\ndocs = [vector(d[\"terms\"]) for d in corpus]\ndef search(query, k=2):\n    q = vector(query)\n    scores = [sum(a*b for a,b in zip(q,d)) for d in docs]\n    order = sorted(range(len(corpus)), key=lambda i: (-scores[i], corpus[i][\"id\"]))\n    return [corpus[i] for i in order[:k] if scores[i] > 0]\n# 一个可检查的工具调用协议\ncall = json.loads('{\"tool\":\"search\",\"arguments\":{\"query\":\"相机 标定 内参\"}}')\nassert call[\"tool\"] == \"search\"\nassert isinstance(call[\"arguments\"][\"query\"], str)\nhits = search(call[\"arguments\"][\"query\"])\nprint(\"retrieved:\", [d[\"id\"] for d in hits])\n# 抽取式回答基线；接入 LLM 时仍返回相同的 answer/citations 结构\nresult = {\"answer\": hits[0][\"text\"], \"citations\": [hits[0][\"id\"]]}\nassert set(result[\"citations\"]) <= {d[\"id\"] for d in hits}\nprint(json.dumps(result, ensure_ascii=False))\neval_set = [(\"相机 内参\", \"D1\"), (\"机械臂 逆运动学\", \"D2\"), (\"LoRA 微调\", \"D3\")]\nrecall = sum(gold in [d[\"id\"] for d in search(q,1)] for q,gold in eval_set)/len(eval_set)\nprint(\"Recall@1:\", f\"{recall:.3f}\")\nprint(\"unknown query:\", search(\"温度 湿度\"))\n",
        "codeLanguage": "python",
        "expected": "retrieved: ['D1', 'D4']\n{\"answer\": \"内参标定用多张不同姿态的棋盘格图像拟合相机模型。\", \"citations\": [\"D1\"]}\nRecall@1: 1.000\nunknown query: []"
      },
      {
        "title": "3. 引用存在、引用正确、答案正确是三个检查",
        "paragraphs": [
          "代码中的集合检查确认引用 ID 来自本次召回片段。它解决了“引用是否存在”；接着还要逐句核对回答是否由所引片段支持。若回答声称 D1 给出焦距数值，但 D1 只有标定方法，引用虽然存在，证据仍不匹配。",
          "建立一个小型评估表：question、relevant_chunk_ids、required_facts、answerable。检索层报告 Recall@k；回答层检查必要事实覆盖、引用支持与无答案识别。对于一个问题有多个必要片段的情况，Recall@k 应统计召回相关片段数除以全部相关片段数。",
          "把“相机 内参”改写成“焦距和主点如何获得”会暴露纯词匹配的不足。下一轮可加入同义词扩展或向量检索，再用同一评估集比较。对“温度 湿度”返回空结果，则检验了知识库没有相关内容时的分支。"
        ]
      },
      {
        "title": "4. 工具调用是一份待执行的结构化请求",
        "paragraphs": [
          "工具调用把“请搜索这个问题”编码为 tool、arguments 等字段。模型产生请求，应用检查工具名与参数类型，执行对应函数，然后把执行结果作为新的上下文返回模型。结构化输出定义可解析的格式；工具运行才产生环境中的结果。",
          "示例将 search 作为唯一可调用函数，应用按名称分派。实际扩展到计算器、数据库或标定程序时，为每个工具定义参数类型、返回字段、错误信息和可重试条件。像焦距这样的量带上单位，像位姿这样的量带上坐标系，才能在后续推理中正确使用。",
          "JSON 能解析只说明语法有效。建议分别记录 JSON 解析率、字段校验通过率、工具执行成功率和最终任务完成率。例如调用成功但问题所需证据未找到，应在检索层修复，而不是继续调整回答风格。"
        ]
      },
      {
        "title": "5. 接成一个机器人资料助手",
        "paragraphs": [
          "第一步收集 20 个真实问题，包括概念、计算与资料定位。第二步给每题标注证据章节；第三步运行当前检索基线，查看失败题；第四步只针对主要失败类型修改切块或检索；第五步接入生成器并检查每项结论的引用。",
          "带学内容可以进一步输出一个操作序列，例如读取图像→检测角点→拟合内参→报告误差。将每一步的输入、输出和对应原文一起保存，就能从问答继续走向有环境反馈的 Agent；研究专题会进一步讨论长任务中的记忆压缩。"
        ]
      }
    ],
    "exercise": {
      "question": "把 top-k 从 2 改成 10，为什么回答质量可能不升反降？",
      "answer": "更多候选可能加入不相关或相互冲突的片段，消耗上下文并干扰生成。先看 relevant_chunk_ids 是否确实增加，再看排序和逐条证据支持。可加入十段包含“相机”但主题不同的文本，用同一组查询重新比较 Recall@k 和最终事实正确率。"
    },
    "sources": [
      {
        "title": "RAG 原论文",
        "url": "https://arxiv.org/abs/2005.11401"
      },
      {
        "title": "Hugging Face 工具调用接口",
        "url": "https://huggingface.co/docs/transformers/chat_extras"
      }
    ],
    "resourceIds": [
      "cs224n",
      "cs336"
    ],
    "taskTitle": "在四段资料里找到相机内参的证据",
    "quickSteps": [
      {
        "title": "运行本地检索",
        "text": "用 Python 标准库运行代码，查看“相机 标定 内参”的返回 ID。"
      },
      {
        "title": "检查引用",
        "text": "对照输出 answer 与 D1 原文；citations 中的 D1 必须属于检索返回结果。"
      },
      {
        "title": "换一个问法",
        "text": "把 query 换成“焦距 主点”，看词匹配漏召回；再补同义词，比较同一问题。"
      }
    ],
    "quickResult": "原始查询返回 D1、D4；三个已标注问题的 Recall@1 为 1.000，无关查询返回空列表。",
    "knowledge": {
      "id": "llm-rag-tools",
      "category": "llm",
      "direction": "agents",
      "title": "检索增强与工具交互",
      "summary": "检索增强把外部证据送入上下文，工具交互让模型获得计算与环境结果；Agent 再根据这些新信息决定下一步动作。",
      "essentials": [
        {
          "title": "资料怎样成为模型当前可用的证据？",
          "text": "检索分数衡量匹配关系，召回率衡量任务需要的证据有没有被找到。",
          "paragraphs": [
            "资料先被切成带来源和位置标识的片段，再建立词项或向量索引。词项检索依赖字词匹配，向量检索通过表示相似度寻找语义接近的内容。切块大小影响检索对象：过短容易丢失限定条件，过长又可能让关键内容被无关文本稀释。标题和相邻上下文常可帮助片段保留原意。",
            "相似度高不等于已经找齐解题证据。一个问题可能同时需要定义、单位与适用条件，评估应标注相关片段集合，计算前若干结果覆盖了多少。若第一阶段漏掉关键证据，后续重排无法把不存在于候选池的内容找回来，因此召回阶段通常先追求覆盖，再由后续步骤筛选。"
          ],
          "equation": {
            "latex": "\\operatorname{Recall}@k=\\frac{|R(q)\\cap D_k(q)|}{|R(q)|},\\qquad s_{\\rm dense}(q,d)=\\hat e_q^\\top\\hat e_d",
            "plain": "Recall@k=相关片段与前 k 项交集数量/全部相关片段数量；向量分数=单位查询向量ᵀ×单位文档向量",
            "terms": [
              {
                "symbol": "R(q)",
                "meaning": "人工或任务标注的相关片段集合，假定非空"
              },
              {
                "symbol": "D_k(q)",
                "meaning": "检索返回的前 k 个片段"
              },
              {
                "symbol": "ê_q,ê_d",
                "meaning": "归一化后的查询与片段表示"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Recall@k=相关片段与前 k 项交集数量/全部相关片段数量；向量分数=单位查询向量ᵀ×单位文档向量\"><mrow><mo>Recall</mo><mi>@</mi><mi>k</mi><mo>=</mo><mfrac><mrow><mo stretchy=\"false\">|</mo><mi>R</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo stretchy=\"false\">)</mo><mo>∩</mo><msub><mi>D</mi><mi>k</mi></msub><mo stretchy=\"false\">(</mo><mi>q</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">|</mo></mrow><mrow><mo stretchy=\"false\">|</mo><mi>R</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">|</mo></mrow></mfrac><mo>,</mo><mspace width=\"2em\" /><msub><mi>s</mi><mrow><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">n</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">e</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>q</mi><mo>,</mo><mi>d</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msubsup><mover accent=\"true\"><mi>e</mi><mo>^</mo></mover><mi>q</mi><mo>⊤</mo></msubsup><msub><mover accent=\"true\"><mi>e</mi><mo>^</mo></mover><mi>d</mi></msub></mrow></math>",
            "mathmlSource": "\\operatorname{Recall}@k=\\frac{|R(q)\\cap D_k(q)|}{|R(q)|},\\qquad s_{\\rm dense}(q,d)=\\hat e_q^\\top\\hat e_d"
          },
          "worked": {
            "title": "召回率与排序的区别",
            "text": "一道题需要 3 个片段，前 5 项找到其中 2 个，Recall@5=2/3。把这 2 项排到前面改善排序，但不会把召回率变成 1。"
          },
          "plain": [
            "检索增强先把文档切成带来源的片段，再根据问题找出相关内容。文字匹配适合寻找直接出现的词语，向量匹配用数字表示比较语义，使表达不同但意思接近的片段也有机会被找到。",
            "一个问题可能同时需要定义、参数和适用条件，因此召回阶段要让关键证据进入候选集合。片段保留标题与上下文，能够帮助后面的模型理解其中的单位、对象和使用范围。"
          ]
        },
        {
          "title": "找到候选资料后为什么还要重新排序？",
          "text": "粗检索负责缩小搜索空间，精评分与片段组合决定模型实际读到什么。",
          "paragraphs": [
            "双编码器可预先计算文档向量，因此检索快；交叉编码器把问题与候选一起输入网络，能够直接比较否定词、限定条件和实体关系，但逐对计算更贵。常见做法先召回较多候选，再对这小集合重排。它把昂贵的细读限定在可能相关的材料上，而不是扫描全部文档。",
            "最终上下文还受词元预算约束，不能只机械保留分数最高的若干项。高度重复片段会浪费位置，缺少标题或单位的片段可能无法独立解释。下面的预算式刻画最简单的相关性选择；实际组装还可加入去重、相邻段合并与来源覆盖，让送给生成器的证据在整体上完整且可追溯。"
          ],
          "equation": {
            "latex": "S^*=\\operatorname{argmax}_{S\\subseteq D}\\sum_{d\\in S}s(q,d)\\quad\\mathrm{s.t.}\\quad\\sum_{d\\in S}\\ell(d)\\le B",
            "plain": "在 Σ片段词元数≤B 的条件下，选择总相关分数最大的片段集合；此式为简化预算模型",
            "terms": [
              {
                "symbol": "D",
                "meaning": "重排候选集合"
              },
              {
                "symbol": "s(q,d)",
                "meaning": "问题与片段的精评分"
              },
              {
                "symbol": "ℓ(d)",
                "meaning": "片段的词元数"
              },
              {
                "symbol": "B",
                "meaning": "可用于外部证据的上下文预算"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"在 Σ片段词元数≤B 的条件下，选择总相关分数最大的片段集合；此式为简化预算模型\"><mrow><msup><mi>S</mi><mo>*</mo></msup><mo>=</mo><msub><mo>argmax</mo><mrow><mi>S</mi><mo>⊆</mo><mi>D</mi></mrow></msub><munder><mo>∑</mo><mrow><mi>d</mi><mo>∈</mo><mi>S</mi></mrow></munder><mi>s</mi><mo stretchy=\"false\">(</mo><mi>q</mi><mo>,</mo><mi>d</mi><mo stretchy=\"false\">)</mo><mspace width=\"1em\" /><mrow><mi mathvariant=\"normal\">s</mi><mo>.</mo><mi mathvariant=\"normal\">t</mi><mo>.</mo></mrow><mspace width=\"1em\" /><munder><mo>∑</mo><mrow><mi>d</mi><mo>∈</mo><mi>S</mi></mrow></munder><mi>ℓ</mi><mo stretchy=\"false\">(</mo><mi>d</mi><mo stretchy=\"false\">)</mo><mo>≤</mo><mi>B</mi></mrow></math>",
            "mathmlSource": "S^*=\\operatorname{argmax}_{S\\subseteq D}\\sum_{d\\in S}s(q,d)\\quad\\mathrm{s.t.}\\quad\\sum_{d\\in S}\\ell(d)\\le B"
          },
          "plain": [
            "第一轮检索从大量资料中迅速缩小范围，重排再把问题与候选一起细看，比较条件、否定词和具体关系。更昂贵的判断集中在小集合上，就能兼顾搜索速度与证据相关性。",
            "最终上下文有长度预算，需要合并相邻内容、去掉重复片段，并保留完整条件和来源。这样有限空间能够容纳更有用的证据，模型读到的材料也更容易对应到原文位置。"
          ]
        },
        {
          "title": "回答和工具结果怎样回到可检查的内容？",
          "text": "证据进入上下文后，还要建立结论与原文之间的可检查对应关系。",
          "paragraphs": [
            "生成器根据问题与组装好的证据预测回答，引用标识应指向本次实际读取的片段。引用存在只说明位置有效，结论是否被支持需要逐条核对内容：来源给出的是定义、推断还是实验条件，都影响能够推出什么。检索评估和回答评估因此分别检查覆盖情况与推理使用情况。",
            "工具调用进一步把请求交给可执行程序，再把真实返回结果加入上下文。模型写出计算请求不会自动获得正确结果，应用还需要解析参数、执行并绑定返回值。检索、计算和环境操作都能作为这一循环中的工具；任务状态应根据执行反馈更新，而不是仅根据模型曾经表达过的计划更新。"
          ],
          "equation": {
            "latex": "p_\\theta(y\\mid q,C)=\\prod_t p_\\theta(y_t\\mid q,C,y_{<t})",
            "plain": "pθ(y|q,C)=Π_t pθ(y_t|q,C,y_<t)",
            "terms": [
              {
                "symbol": "q",
                "meaning": "问题或当前任务"
              },
              {
                "symbol": "C",
                "meaning": "带来源的检索证据和工具反馈"
              },
              {
                "symbol": "y",
                "meaning": "条件生成的回答；概率本身不是事实核验结果"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"pθ(y|q,C)=Π_t pθ(y_t|q,C,y_&lt;t)\"><mrow><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>y</mi><mo>∣</mo><mi>q</mi><mo>,</mo><mi>C</mi><mo stretchy=\"false\">)</mo><mo>=</mo><munder><mo>∏</mo><mi>t</mi></munder><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>y</mi><mi>t</mi></msub><mo>∣</mo><mi>q</mi><mo>,</mo><mi>C</mi><mo>,</mo><msub><mi>y</mi><mrow><mo>&lt;</mo><mi>t</mi></mrow></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "p_\\theta(y\\mid q,C)=\\prod_t p_\\theta(y_t\\mid q,C,y_{<t})"
          },
          "decision": {
            "title": "定位错误在哪一层",
            "text": "证据没找到先改召回；找到但没送入模型先改重排与组装；证据完整却结论不符，再检查生成与引用对应。"
          },
          "plain": [
            "生成器把问题与证据一起读取，再组织回答并标注来源。引用需要对应具体结论：定义支持概念解释，实验条件限定结果的适用范围，读者可以沿这些对应关系检查回答如何得出。",
            "工具调用会产生带名称和参数的请求，应用执行后把真实结果送回模型。检索、计算和环境操作都能采用这个接口，后续回答便可以继续结合新的资料或执行反馈进行判断。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "问题 → 检索",
          "text": "召回可定位的外部证据"
        },
        {
          "label": "决策 → 工具",
          "text": "结构化参数进入可执行接口"
        },
        {
          "label": "执行反馈 → 新决策",
          "text": "观察更新上下文与任务状态"
        }
      ],
      "connections": [
        "llm-agent-memory",
        "llm-test-time-compute"
      ],
      "sources": [
        {
          "title": "RAG",
          "url": "https://arxiv.org/abs/2005.11401",
          "focus": "第 2 节与图 1：检索器、文档条件生成器及两者的组合"
        },
        {
          "title": "Hugging Face · Tool use",
          "url": "https://huggingface.co/docs/transformers/chat_extras",
          "focus": "工具调用示例：工具定义、调用请求、执行结果与后续生成"
        }
      ],
      "examplePurpose": "本地检索与引用检查把召回、证据组织和工具请求分别呈现，便于观察每层职责。",
      "flow": {
        "title": "检索增强问答：文档和问题怎样形成带来源的回答",
        "steps": [
          {
            "label": "切块建立索引",
            "input": "文档文本、标题、来源链接与章节位置",
            "operation": "按完整语义切分文档，为每个片段保留来源标识，再建立文字或向量索引。这样检索器可以快速定位候选内容，后续回答也能沿标识回到原文，保持证据与来源的对应关系。",
            "output": "可搜索片段集合及来源映射，等待用户问题"
          },
          {
            "label": "召回相关片段",
            "input": "用户问题：字符串；已建立的文档索引",
            "operation": "将问题转成查询，依据词语匹配或语义相似度取出一批相关片段。先保留足够多的候选，使定义、条件和补充信息有机会进入集合，再把精细判断交给后面的重排步骤。",
            "output": "候选片段列表、初步分数与来源标识"
          },
          {
            "label": "重排组织证据",
            "input": "问题、候选片段与上下文词元预算",
            "operation": "把问题与候选逐项比较，优先保留真正满足问题条件的内容，再合并相邻段落并去掉重复。按预算组成带来源的证据上下文，让模型在有限输入长度中读到完整且有关的资料。",
            "output": "问题加证据上下文，送入回答生成器"
          },
          {
            "label": "生成带引回答",
            "input": "问题、证据上下文与引用标识",
            "operation": "根据材料组织回答，把每项关键结论连接到支持它的片段。保留定义、单位和条件，使读者能够看清结论来自哪里；新的检索问题还可以继续触发同样的取证与生成流程。",
            "output": "回答文本与对应来源，交付读者查看"
          }
        ],
        "caption": "图中展示文档检索增强问答；索引负责定位，重排负责选择，生成器负责依据证据组织回答。"
      },
      "figures": [
        {
          "id": "rag",
          "file": "rag.png",
          "sourceUrl": "https://arxiv.org/pdf/2005.11401v4",
          "paperTitle": "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
          "authors": "Patrick Lewis 等",
          "year": 2020,
          "figure": "Figure 1",
          "page": 2,
          "alt": "RAG 原论文架构：查询编码器把问题变成向量，检索器从文档索引选择相关文档，生成器结合问题和文档生成答案，并对文档条件下的预测加权。",
          "reading": [
            "从左到右：问题经 Query Encoder 变成查询向量 q(x)，与文档向量比较，取回得分较高的文档。",
            "中间的每份候选文档都和原问题一起送入 Generator，产生由该文档支持的答案预测。",
            "右侧 Marginalize 表示按检索概率汇总这些预测。顶部虚线表示训练时，损失会更新查询编码器与生成器。"
          ],
          "guideIds": [
            "llm-rag-tools"
          ],
          "context": "2020 年 RAG 原论文的检索与生成联合模型，用于理解外部资料怎样进入答案生成过程。",
          "width": 1801,
          "height": 526,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/rag.png"
        }
      ],
      "diagrams": [
        {
          "id": "llm-rag-tools-evidence-recall",
          "file": "llm-rag-tools-evidence-recall.svg",
          "guideId": "llm-rag-tools",
          "sectionIndex": 0,
          "title": "找得像与找得全：检索排名和证据覆盖是两件事",
          "caption": "检索候选包含 A 却遗漏 C，因此必要证据召回率为 50%。",
          "alt": "六个文档片段中 A 和 C 为必要证据，检索召回 A B D，只覆盖两项必要证据中的一项。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-rag-tools-evidence-recall.svg"
        },
        {
          "id": "llm-rag-tools-reranking",
          "file": "llm-rag-tools-reranking.svg",
          "guideId": "llm-rag-tools",
          "sectionIndex": 1,
          "title": "重排细看问题条件，再把相关片段放进上下文",
          "caption": "重排将真正符合 R2 条件的片段提到首位，再按长度预算组织证据。",
          "alt": "粗检索排序 A B C D 经过重排变为 C A D B，前两项进入最终上下文。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-rag-tools-reranking.svg"
        }
      ]
    }
  },
  {
    "id": "llm-agent-memory",
    "category": "llm",
    "track": "frontier",
    "title": "Agent 前沿：长期记忆、训练与协作",
    "subtitle": "工作上下文、信用分配与信息流",
    "lead": "长任务需要持续管理状态，用任务结果改进行动，并协调多个工作上下文。围绕 AgentFold、CompactionRL、ToolVerse 和 Agent Scaling，理解记忆、训练环境与协作结构怎样共同影响完成质量。",
    "level": "研究专题",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "AgentFold · 原论文 v1，2025-10-28",
        "url": "https://arxiv.org/html/2510.24699v1",
        "focus": "图 2；§3.2–3.4 的摘要块、折叠指令与 SFT 数据生成"
      },
      {
        "title": "CompactionRL · 原论文 v2，2026-10-01",
        "url": "https://arxiv.org/html/2607.05378v2",
        "focus": "图 2；§3.1 的训练片段；§3.2 的 token loss 与式 9；表 2 的摘要损失消融"
      },
      {
        "title": "ToolVerse · 原论文 v1，2026-07-17",
        "url": "https://arxiv.org/html/2607.15660v1",
        "focus": "图 1–2；§3.1 环境；§3.2 依赖图与 DUS；§3.3 TARA；附录 B 的验证细节"
      },
      {
        "title": "Agent Scaling · 原论文 v3",
        "url": "https://arxiv.org/html/2512.08296v3",
        "focus": "§3 体系定义；§4 与附录 E 的架构、基准及评估设置"
      }
    ],
    "resourceIds": [
      "cs336",
      "openvla"
    ],
    "knowledge": {
      "id": "llm-agent-memory",
      "category": "llm",
      "direction": "agents",
      "title": "Agent 前沿：长期记忆、训练与协作",
      "summary": "长任务需要持续管理状态，用任务结果改进行动，并协调多个工作上下文。围绕 AgentFold、CompactionRL、ToolVerse 和 Agent Scaling，理解记忆、训练环境与协作结构怎样共同影响完成质量。",
      "essentials": [
        {
          "title": "工作记忆：下一步究竟需要保留哪些信息？",
          "text": "把历史整理成目标、已确认状态和未完成事项，再用新观测持续更新。",
          "paragraphs": [
            "任务越长，工具返回与中间结果越多。当前上下文承担正在处理的工作，外部存储保存可以回查的资料，任务状态则描述已经完成什么、接下来还缺什么。三者通过精确路径、来源和时间对应起来，模型才能在有限窗口里继续行动。",
            "AgentFold 把旧交互整理成不同粒度的摘要，保留最新反馈的细节；CompactionRL 进一步让摘要生成参与训练。理解它们时，关注一次整理之后哪些信息还能影响决策：关键约束、已排除的选择、当前产物和待解决问题。随后让执行器从同一个断点恢复，观察任务是否顺利继续。"
          ],
          "plain": [
            "工作记忆保存继续行动需要的状态：目标、已完成事项、关键证据和下一步。原始资料可以保留可回查入口。",
            "记忆质量可以通过恢复后的任务结果判断。AgentFold 学整理动作，CompactionRL 用任务奖励训练信息取舍。"
          ],
          "equation": {
            "latex": "m_t=g(h_t),\\qquad\\pi(a_t\\mid h_t,o_t)\\approx\\pi(a_t\\mid m_t,o_t)",
            "plain": "记忆 m_t=g(历史 h_t)；给定新观测后，压缩前后的行动分布应尽量接近",
            "terms": [
              {
                "symbol": "h_t",
                "meaning": "已有交互历史"
              },
              {
                "symbol": "m_t",
                "meaning": "压缩后的任务记忆"
              },
              {
                "symbol": "o_t",
                "meaning": "新的环境观测"
              },
              {
                "symbol": "π",
                "meaning": "根据可见状态选择行动的策略"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"记忆 m_t=g(历史 h_t)；给定新观测后，压缩前后的行动分布应尽量接近\"><mrow><msub><mi>m</mi><mi>t</mi></msub><mo>=</mo><mi>g</mi><mo stretchy=\"false\">(</mo><msub><mi>h</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><mi>π</mi><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo>∣</mo><msub><mi>h</mi><mi>t</mi></msub><mo>,</mo><msub><mi>o</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>≈</mo><mi>π</mi><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo>∣</mo><msub><mi>m</mi><mi>t</mi></msub><mo>,</mo><msub><mi>o</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "m_t=g(h_t),\\qquad\\pi(a_t\\mid h_t,o_t)\\approx\\pi(a_t\\mid m_t,o_t)"
          }
        },
        {
          "title": "Agent RL：怎样把多轮交互的结果分配给行动？",
          "text": "环境产生可检查的反馈，训练算法把反馈转成各步输出的更新信号。",
          "paragraphs": [
            "一条 Agent 轨迹包含模型生成的行动，也包含工具提供的观测。模型输出决定调用什么，环境执行决定结果是什么。训练先收集这些交替出现的记录，再评价步骤或整项任务；策略更新时要标清哪些输出来自模型，以及它们分别获得什么优势信号。",
            "长期任务的奖励往往较晚出现，信用分配需要把这个结果联系到较早的选择。ToolVerse 用有状态工具环境和依赖任务，并以逐轮奖励构造 TARA 优势；CompactionRL 把压缩产生的摘要 token 一起训练，处理不同片段长度与奖励距离。两者分别推进过程反馈与跨片段训练。"
          ],
          "plain": [
            "先分清轨迹里的两种内容：模型采取的动作、环境返回的输入条件。奖励和优势决定模型输出怎样被强化。",
            "奖励可以评价最后结果，也可以评价中间步骤。长任务还需要处理早期动作离最终反馈较远的问题。"
          ],
          "equation": {
            "latex": "\\mathcal L_{\\rm PG}=-\\frac{1}{\\sum_i m_i}\\sum_i m_i A_i\\log\\pi_\\theta(y_i\\mid h_i)",
            "plain": "策略梯度示意：对模型输出 token 的优势加权；实际 PPO 进一步使用概率比裁剪。",
            "terms": [
              {
                "symbol": "m_i",
                "meaning": "该位置是否属于参与训练的模型输出"
              },
              {
                "symbol": "A_i",
                "meaning": "分配给该输出的优势"
              },
              {
                "symbol": "y_i, h_i",
                "meaning": "输出 token 及它所依据的上下文"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"策略梯度示意：对模型输出 token 的优势加权；实际 PPO 进一步使用概率比裁剪。\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">P</mi><mi mathvariant=\"normal\">G</mi></mrow></msub><mo>=</mo><mo>−</mo><mfrac><mrow><mn>1</mn></mrow><mrow><msub><mo>∑</mo><mi>i</mi></msub><msub><mi>m</mi><mi>i</mi></msub></mrow></mfrac><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>m</mi><mi>i</mi></msub><msub><mi>A</mi><mi>i</mi></msub><mi>log</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>y</mi><mi>i</mi></msub><mo>∣</mo><msub><mi>h</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "\\mathcal L_{\\rm PG}=-\\frac{1}{\\sum_i m_i}\\sum_i m_i A_i\\log\\pi_\\theta(y_i\\mid h_i)"
          }
        },
        {
          "title": "协作与评估：把任务依赖和信息流一起设计",
          "text": "可分开的工作分别推进，依赖共享状态的步骤保持清楚的交接与核对。",
          "paragraphs": [
            "多个 Agent 各有自己的上下文，系统要决定谁负责哪个子目标、何时通信、由谁汇总。独立式分别探索后合并，集中式由协调者分工与整合，去中心化允许成员直接交流。每种结构都改变信息的可见范围，也改变重复探索和结果核对的方式。",
            "先把任务画成依赖图，再选择信息流：能够独立取得的证据可以分别处理，必须读取前一步结果的操作保持顺序。评估时同时记录任务完成、token、工具调用和时间，并检查交接是否保留依据。Agent Scaling 正是把这些组织方式放到匹配预算的任务中比较，研究协作结构怎样与任务特点配合。"
          ],
          "plain": [
            "协作的核心是信息如何分工与汇合。明确输入、产物和核对责任，各成员才能围绕同一目标工作。",
            "同时比较结果质量和资源开销。固定模型、工具与总预算，有助于看清组织方式带来的差异。"
          ],
          "equation": {
            "latex": "C_{\\rm total}=\\sum_{j=1}^{n}C_j+C_{\\rm coordination}",
            "plain": "总资源成本等于各成员的执行成本之和，再加上协调与汇总成本。",
            "terms": [
              {
                "symbol": "C_j",
                "meaning": "第 j 个成员的执行成本"
              },
              {
                "symbol": "C_coordination",
                "meaning": "分配、通信、核对和汇总消耗"
              },
              {
                "symbol": "n",
                "meaning": "成员数量；成本可用 token 或货币计量"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"总资源成本等于各成员的执行成本之和，再加上协调与汇总成本。\"><mrow><msub><mi>C</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">l</mi></mrow></msub><mo>=</mo><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>n</mi></mrow></munderover><msub><mi>C</mi><mi>j</mi></msub><mo>+</mo><msub><mi>C</mi><mrow><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">n</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">n</mi></mrow></msub></mrow></math>",
            "mathmlSource": "C_{\\rm total}=\\sum_{j=1}^{n}C_j+C_{\\rm coordination}"
          }
        }
      ],
      "diagram": [
        {
          "label": "历史行动 + 环境结果",
          "text": "形成完整任务轨迹"
        },
        {
          "label": "压缩 → 状态与近期交互",
          "text": "保留后续决策必需的信息"
        },
        {
          "label": "恢复执行 → 任务奖励",
          "text": "评价记忆是否支撑任务继续"
        }
      ],
      "connections": [
        "llm-agent-foundations",
        "llm-rag-tools",
        "llm-post-training",
        "robot-reinforcement"
      ],
      "sources": [
        {
          "title": "AgentFold · 原论文 v1，2025-10-28",
          "url": "https://arxiv.org/html/2510.24699v1",
          "focus": "图 2；§3.2–3.4 的摘要块、折叠指令与 SFT 数据生成"
        },
        {
          "title": "CompactionRL · 原论文 v2，2026-10-01",
          "url": "https://arxiv.org/html/2607.05378v2",
          "focus": "图 2；§3.1 的训练片段；§3.2 的 token loss 与式 9；表 2 的摘要损失消融"
        },
        {
          "title": "ToolVerse · 原论文 v1，2026-07-17",
          "url": "https://arxiv.org/html/2607.15660v1",
          "focus": "图 1–2；§3.1 环境；§3.2 依赖图与 DUS；§3.3 TARA；附录 B 的验证细节"
        },
        {
          "title": "Agent Scaling · 原论文 v3",
          "url": "https://arxiv.org/html/2512.08296v3",
          "focus": "§3 体系定义；§4 与附录 E 的架构、基准及评估设置"
        }
      ],
      "frontier": {
        "title": "将上下文压缩纳入强化学习",
        "text": "CompactionRL 让摘要词元与执行词元共享任务奖励，研究可训练记忆对固定峰值上下文下长期执行的作用。",
        "url": "https://arxiv.org/html/2607.05378v2",
        "date": "2026.10.01"
      },
      "flow": {
        "title": "上下文压缩：工具历史怎样转成可恢复的任务状态",
        "steps": [
          {
            "label": "保存交互记录",
            "input": "任务目标、工具请求与真实返回结果",
            "operation": "将每次行动与对应结果放在一起，记录已经完成的操作和产生的文件或测量值。保留时间与版本信息，使后续整理能够区分当前状态、旧状态和仍待执行的计划，建立准确的任务历史。",
            "output": "按时间组织的交互历史，送入状态整理"
          },
          {
            "label": "提取任务状态",
            "input": "交互历史与原始任务目标",
            "operation": "找出继续任务所需的目标、产物位置、关键约束、失败尝试和未解决问题，压缩重复描述。对会改变下一步选择的细节保留明确值和来源，让摘要能够支持实际行动而保持篇幅集中。",
            "output": "较短的状态摘要及重要来源位置"
          },
          {
            "label": "重建可读上下文",
            "input": "状态摘要、原始指令与最近几轮交互",
            "operation": "将摘要与近期原始反馈重新组成上下文，保留最新工具结果的具体内容。这样模型既能读取长期任务状态，也能准确知道刚刚发生的变化，再根据可用信息安排下一步操作。",
            "output": "恢复后的工作上下文，送入执行策略"
          },
          {
            "label": "继续行动反馈",
            "input": "工作上下文与新的环境观测",
            "operation": "结合记忆和当前观测选择行动，执行工具后把结果写回历史。任务继续时反复更新状态，在下一次需要压缩时沿用同样流程，使长期目标、已完成工作与即时反馈保持联系。",
            "output": "新行动、执行结果和更新后的任务历史"
          }
        ],
        "caption": "图中展示压缩后恢复执行的循环；记忆保留决策需要的历史，新观测持续更新环境状态。"
      },
      "figures": [
        {
          "id": "agentfold",
          "paperTitle": "AgentFold: Long-Horizon Web Agents with Proactive Context Management",
          "authors": "Rui Ye 等",
          "year": 2025,
          "version": "arXiv v1，2025-10-28",
          "figure": "Figure 2",
          "page": 4,
          "alt": "AgentFold 原图：上下文由问题、工具、多尺度状态摘要和最新交互组成，模型在行动时同时决定折叠历史的范围，将单步细节或完整子任务压缩成摘要。",
          "reading": [
            "先看左侧：旧轨迹保存成多尺度摘要，最新一轮的解释、工具调用和返回结果保留完整记录。",
            "再看右侧两种折叠：Granular Condensation 压缩一个步骤，Deep Consolidation 把连续多步合成一个子任务摘要。",
            "沿底部回路看：折叠后的摘要和新工具结果更新下一轮上下文，模型每轮继续选择行动和要保留的历史。"
          ],
          "context": "Figure 2 展示网页检索 AgentFold 的中间交互步骤与两种历史折叠操作。",
          "sourceUrl": "https://arxiv.org/pdf/2510.24699v1",
          "file": "agentfold.png",
          "src": "./assets/papers/agentfold.png",
          "guideIds": [
            "llm-agent-memory"
          ],
          "sourceType": "原论文图截取",
          "width": 2201,
          "height": 513
        },
        {
          "id": "compactionrl",
          "paperTitle": "CompactionRL: Reinforcement Learning with Context Compaction for Long-Horizon Agents",
          "authors": "Yujiang Li 等",
          "year": 2026,
          "version": "arXiv v2，2026-10-01",
          "figure": "Figure 2",
          "page": 4,
          "alt": "CompactionRL 原图：上下文预算不足时生成摘要，用摘要和最近几轮恢复上下文，继续后续执行；所有执行片段和摘要片段共享最终任务奖励，并跨片段传播优势。",
          "reading": [
            "从左上开始：执行到剩余上下文低于阈值时，策略生成摘要 S，随后开启新的执行片段。",
            "看中间 Resume context：恢复输入由摘要和最近 k 轮组成，长任务通过多个片段接续完成。",
            "沿蓝线和上方弧线看：最终奖励 R 用于执行和摘要两类片段；跨片段 GAE 把后续结果纳入更早 token 的优势估计。"
          ],
          "context": "Figure 2 同时展示执行时的上下文压缩与训练时的跨片段奖励、优势传播，采用 2026-10-01 更新版。",
          "sourceUrl": "https://arxiv.org/pdf/2607.05378v2",
          "file": "compactionrl.png",
          "src": "./assets/papers/compactionrl.png",
          "guideIds": [
            "llm-agent-memory"
          ],
          "sourceType": "原论文图截取",
          "width": 2201,
          "height": 854
        },
        {
          "id": "toolverse",
          "paperTitle": "ToolVerse: Unlocking Massive Environments and Long-Horizon Tasks for Agentic Reinforcement Learning",
          "authors": "Shuaiyu Zhou 等",
          "year": 2026,
          "version": "arXiv v1，2026-07-17",
          "figure": "Figure 1",
          "page": 3,
          "alt": "ToolVerse 原图：工具定义被转成可执行 MCP 环境，工具依赖图构造长任务，交互轨迹再按回合评价并用于强化学习。",
          "reading": [
            "先看左侧：从工具定义和 Schema 生成带状态数据库的可执行环境，通过语法检查和单元测试后保存。",
            "看右上：图节点代表工具，连边代表参数或语义依赖；动态解锁可用工具，组成存在前后关系的长任务。",
            "最后看右下：模型产生工具调用轨迹，逐轮比对参考轨迹，再结合本轮与后续表现计算优势，用于策略训练。"
          ],
          "context": "Figure 1 把环境生成、依赖图任务构造和逐回合优势估计连成完整训练流程。",
          "sourceUrl": "https://arxiv.org/pdf/2607.15660v1",
          "file": "toolverse.png",
          "src": "./assets/papers/toolverse.png",
          "guideIds": [
            "llm-agent-memory"
          ],
          "sourceType": "原论文图截取",
          "width": 2401,
          "height": 1416
        },
        {
          "id": "agent-scaling",
          "paperTitle": "Towards a Science of Scaling Agent Systems",
          "authors": "Yubin Kim 等",
          "year": 2025,
          "version": "arXiv v3，2026-04-08；初稿 2025-12-09",
          "figure": "Figure 2",
          "page": 11,
          "alt": "Agent 系统扩展研究原图：六个基准中，单 Agent 与独立、去中心化、中心化、混合式多 Agent 的表现分布；不同任务中协作结构的收益方向和大小不同。",
          "reading": [
            "先看底部图例：灰色是单 Agent，四种彩色分别代表独立、去中心化、中心化和混合式协作；菱形是平均值。",
            "比较 Finance Agent 与 PlanCraft：同样增加协作环节，在可拆分分析和连续状态规划中呈现不同结果。",
            "红绿数字是相对单 Agent 平均表现的百分比变化。阅读时同时核对任务、模型和执行预算，再决定采用哪种协作结构。"
          ],
          "context": "Figure 2 是性能分布图。该论文 v3 用 Table 2 定义五种拓扑；本图比较六类任务的架构收益。百分比为相对变化，非百分点。",
          "sourceUrl": "https://arxiv.org/pdf/2512.08296v3",
          "file": "agent-scaling.png",
          "src": "./assets/papers/agent-scaling.png",
          "guideIds": [
            "llm-agent-memory"
          ],
          "sourceType": "原论文图截取",
          "width": 2001,
          "height": 2155
        }
      ],
      "diagrams": [
        {
          "id": "llm-agent-memory-task-state",
          "file": "llm-agent-memory-task-state.svg",
          "guideId": "llm-agent-memory",
          "sectionIndex": 0,
          "title": "任务记忆保留的是：继续行动需要的状态",
          "caption": "从长记录中提取目标、文件、单位与失败条件，执行器才能接着处理任务。",
          "alt": "左侧四条交互记录，右侧对应保留成待完成目标、标定文件、坐标单位和后续安排。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-agent-memory-task-state.svg"
        },
        {
          "id": "llm-agent-memory-memory-evaluation",
          "file": "llm-agent-memory-memory-evaluation.svg",
          "guideId": "llm-agent-memory",
          "sectionIndex": 1,
          "title": "Agent 强化学习：从交互结果回到参数更新",
          "caption": "这张图按 CompactionRL 的训练设置区分输入与可训练输出；摘要和执行内容共同接受任务反馈。",
          "alt": "上排是采样、评分、更新的训练流程；下排按来源区分模型行动、工具返回与模型摘要。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-agent-memory-memory-evaluation.svg"
        }
      ],
      "agentTopic": true,
      "readings": {
        "title": "前沿研究正在改变三件事：状态、训练与协作",
        "intro": "按问题阅读四篇研究：怎样整理记忆，怎样训练信息取舍，怎样构造工具环境，以及怎样组织多 Agent。日期和版本标在每篇标题下。",
        "overview": {
          "columns": [
            "论文",
            "研究方向",
            "改变的机制"
          ],
          "rows": [
            [
              "AgentFold",
              "工作记忆",
              "用 SFT 学会单步压缩与多步合并"
            ],
            [
              "CompactionRL",
              "可训练记忆",
              "让摘要输出和执行输出共享任务奖励"
            ],
            [
              "ToolVerse",
              "Agent 强化学习",
              "生成有状态环境，用依赖图与逐轮奖励训练工具使用"
            ],
            [
              "Agent Scaling",
              "多 Agent 协作",
              "在同预算下比较任务依赖与信息流结构"
            ]
          ]
        },
        "lessons": [
          {
            "id": "agentfold",
            "title": "AgentFold：边做任务，边整理工作记忆",
            "kicker": "2025.10 · 上下文管理 · 学会保留细节与合并子任务",
            "figureId": "agentfold",
            "summary": "ReAct 循环会不断产生新记录。AgentFold 给循环增加折叠动作：决定哪些记录单独留下，哪些步骤可以合成一个结论。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "上下文组成",
                  "用户问题、工具定义、多尺度摘要块、最近一次完整交互"
                ],
                [
                  "模型输出",
                  "推理、folding 指令、简短解释、工具调用或最终答案"
                ],
                [
                  "折叠操作",
                  "单步压缩保留细节；多步合并收束一段连续历史"
                ],
                [
                  "训练方式",
                  "Fold-Generator 生成并筛选轨迹，再对 Qwen3-30B-A3B-Instruct-2507 做 SFT"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "读取工作区",
                "input": "目标、摘要块、最新工具结果",
                "output": "当前线索与待解决的问题"
              },
              {
                "label": "决定怎样折叠",
                "input": "哪些细节仍会影响后续动作",
                "output": "要替换的步骤范围 + 新摘要"
              },
              {
                "label": "更新并执行",
                "input": "折叠指令 + 下一次工具调用",
                "output": "新的摘要块与工具返回"
              },
              {
                "label": "进入下一轮",
                "input": "新摘要块 + 最近一次完整交互",
                "output": "下一次决策或最终答案"
              }
            ],
            "sections": [
              {
                "title": "历史记录怎样变成决策状态",
                "paragraphs": [
                  "Agent 每次调用工具，都会留下参数、返回内容和中间判断。对下一步有用的信息，通常集中在目标、已确认事实、尚未解决的问题和当前位置。理解上下文管理，先区分完整操作档案与模型这一步实际读到的工作状态。",
                  "AgentFold 把旧记录组织成摘要块，同时保留最新交互的完整内容。旧块负责交代已经查明什么，最新返回负责提供眼前的细节；两部分一起支持下一次动作。"
                ]
              },
              {
                "title": "两种折叠对应两种信息粒度",
                "paragraphs": [
                  "单步压缩只整理最近一步；多步合并会把最近一步连同前面一段摘要块，替换成更粗的总结。折叠指令包含步骤范围与替换文本，因此运行器可以明确更新哪段历史。",
                  "选择粒度时，可以问：后续还需要逐条比较这些证据吗？需要，就保留各自的来源与差异；子问题已有结论，就保存结论、依据和仍待确认的部分。压缩后的信息应继续支持接下来的判断。"
                ]
              },
              {
                "title": "折叠与调用工具在同一轮决定",
                "paragraphs": [
                  "这套方法同时输出记忆更新和外部动作。运行器替换指定摘要块，再把工具调用及返回记为最新交互。模型因此可以围绕下一步要做的事，决定本轮最值得留下的信息。",
                  "沿数据流读图时，跟踪两个变化即可：外部工具改变了可观察的信息，折叠动作改变了模型下次能看到的信息。前者推进任务，后者决定下一轮决策建立在哪些事实之上。"
                ]
              },
              {
                "title": "SFT 怎样教会模型整理上下文",
                "paragraphs": [
                  "训练先用 Fold-Generator 生成结构化交互，筛掉格式不合要求的步骤和环境错误过多的轨迹，再用合格的上下文—回复对做监督微调。模型学习的是动作选择与摘要更新的完整输出。",
                  "SFT 的训练目标，可以理解为提高示范输出的生成概率。数据中如果只保存最后答案，模型就看不到中间的记忆决策；保留每一步输入状态和目标回复，才能监督何时合并、合并什么以及接下来调用什么。"
                ]
              },
              {
                "title": "读结果时，连起来看长度、成本和正确率",
                "paragraphs": [
                  "评估上下文管理，可以同时记录任务成功率、每轮上下文长度、工具调用数和总 token。上下文短会降低单轮读取负担；若遗漏信息导致反复搜索，总成本仍会增加。把这几项放在一起，才能理解记忆整理带来的实际收益。",
                  "再抽查折叠前后的信息：事实是否带来源，失败尝试是否保留原因，待办是否随新证据更新。这样能把最终答错进一步定位为检索、判断或状态保留的问题。"
                ]
              }
            ],
            "takeaway": "AgentFold 把记忆整理纳入每一步决策：保留仍有用的细节，把完成的子任务合并成可以继续使用的状态。",
            "sources": [
              {
                "title": "AgentFold · 原论文 v1，2025-10-28",
                "url": "https://arxiv.org/html/2510.24699v1",
                "focus": "图 2；§3.2–3.4 的摘要块、折叠指令与 SFT 数据生成"
              },
              {
                "title": "Tongyi DeepResearch · 作者项目仓库",
                "url": "https://github.com/Alibaba-NLP/DeepResearch",
                "focus": "Deep Research Agent Family 中的 AgentFold 论文入口与相关 Agent 工具实现"
              }
            ]
          },
          {
            "id": "compactionrl",
            "title": "CompactionRL：让任务结果训练摘要能力",
            "kicker": "2026.10 · v2 更新 · PPO、上下文压缩与跨段奖励",
            "figureId": "compactionrl",
            "summary": "长任务会跨过多次上下文压缩。CompactionRL 同时训练执行动作和摘要生成，让最后的任务结果影响早先的信息取舍。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "压缩与恢复",
                  "剩余预算低于阈值时生成摘要；恢复上下文默认保留最近 2 轮完整交互"
                ],
                [
                  "策略优化",
                  "single-rollout PPO；critic 估计价值，执行与摘要共享任务奖励"
                ],
                [
                  "训练 token",
                  "生成的执行 token 与摘要 token 都参与策略损失，按 token 总数归一化"
                ],
                [
                  "跨段信用分配",
                  "按后续可训练 token 数折扣本段优势；使用位置修正近似跨段 GAE"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "持续执行",
                "input": "当前上下文与工具返回",
                "output": "执行片段、动作与新观察"
              },
              {
                "label": "压缩并恢复",
                "input": "接近预算上限的历史",
                "output": "摘要 + 最近交互组成的新上下文"
              },
              {
                "label": "得到任务奖励",
                "input": "跨越多段的完整执行结果",
                "output": "所有执行段与摘要段共享的奖励"
              },
              {
                "label": "更新策略与价值",
                "input": "token 损失与跨段位置修正",
                "output": "同时改善执行和压缩的策略"
              }
            ],
            "sections": [
              {
                "title": "摘要为什么会影响最后的动作",
                "paragraphs": [
                  "一次压缩会改变之后每一步的输入。当前文件位置、已排除原因和未完成修改，都会影响后续选择。可以把摘要看成任务状态的交接单：下一段能否继续，取决于它是否保留了完成任务所需的信息。",
                  "CompactionRL 接近预算上限时生成摘要，再接上最近交互继续任务。论文把一次工具调用和它的反馈视为完整的一对，保持动作与结果之间的对应关系。"
                ]
              },
              {
                "title": "摘要 token 也进入策略损失",
                "paragraphs": [
                  "执行内容与摘要由同一策略生成，并共享最终任务奖励。single-rollout PPO 用 critic 估计当前状态的价值，从而得到用于更新策略的优势。",
                  "这里要分清输入和输出：系统指令、旧记录和工具返回给模型提供条件；模型新生成的内容才是策略采取的动作。将摘要输出纳入训练，就能让选择保留哪些信息也接受任务反馈。最终成功的轨迹中，有用的信息取舍有机会获得强化。"
                ]
              },
              {
                "title": "长执行段与短摘要段怎样计算权重",
                "paragraphs": [
                  "论文按可训练 token 总数归一化策略损失。这样，每个 token 采用相同的基础权重，压缩次数增加也不会自动增加一个轨迹在分段平均中的权重。",
                  "用一个教学算例理解：两段分别长 10 和 90 个 token，段内平均损失为 1 和 3。先平均两段得到 2；按 token 汇总则是 2.8。两种计算选择了不同的统计单位，进而改变梯度中各部分的相对贡献。"
                ]
              },
              {
                "title": "最终奖励怎样穿过压缩边界",
                "paragraphs": [
                  "论文把本段局部优势再乘以 (γλ) 的 N 次方，N 是此段之后的可训练 token 数。这是按轨迹位置近似修正优势，让更早的片段体现它到最终结果的距离。",
                  "如果把长任务切成数段，并在每段末尾都放同一个最终奖励，早期动作到奖励的距离就会被缩短。教学上可把 γλ 设为 0.9：后面还剩 3 个 token，位置修正系数就是 0.729。时间距离会直接改变早期输出得到的训练信号。"
                ]
              },
              {
                "title": "从消融看清究竟训练了什么",
                "paragraphs": [
                  "论文设置了开启压缩但屏蔽摘要损失的对照，用来分析直接训练摘要的作用。读这类实验，先确认模型、任务和执行环境，再比较有无摘要梯度时的变化。",
                  "还可以按三个问题整理实验：能否跑过一个窗口、恢复后能否接着做、最后能否完成目标。它们分别对应执行长度、状态保留与任务能力。检查某次失败时，沿着摘要前最后一个正确状态向后看，通常更容易找到信息在哪一步丢失。"
                ]
              }
            ],
            "takeaway": "CompactionRL 把记忆质量接到任务结果，并处理压缩带来的两个训练变化：片段长短不同、奖励跨越多个片段。",
            "sources": [
              {
                "title": "CompactionRL · 原论文 v2，2026-10-01",
                "url": "https://arxiv.org/html/2607.05378v2",
                "focus": "图 2；§3.1 的训练片段；§3.2 的 token loss 与式 9；表 2 的摘要损失消融"
              }
            ]
          },
          {
            "id": "toolverse",
            "title": "ToolVerse：把多轮工具使用变成可训练环境",
            "kicker": "2026.07 · Agent RL · 环境合成、依赖图与 TARA",
            "figureId": "toolverse",
            "summary": "Agent RL 需要能执行、能反馈、能反复采样的任务。ToolVerse 把工具定义做成有状态环境，再沿工具依赖生成任务，并为每轮分配训练信号。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "环境实现",
                  "由工具 schema 生成 Python 函数与字典数据库，构成可执行 mock 环境"
                ],
                [
                  "任务组织",
                  "工具依赖图 TDG；DUS 按前置条件逐步解锁工具"
                ],
                [
                  "监督依据",
                  "可回放的 Golden Trace 提供每轮所需工具名和参数"
                ],
                [
                  "训练信号",
                  "TARA = 同轮局部优势 + 加权未来优势；当前正确性门控未来价值"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "构造环境",
                "input": "工具定义、状态数据与函数逻辑",
                "output": "通过检查的可执行工具环境"
              },
              {
                "label": "生成任务",
                "input": "依赖图与动态解锁采样",
                "output": "可执行参考轨迹及对应任务"
              },
              {
                "label": "采样并评价",
                "input": "同一任务的多条工具调用轨迹",
                "output": "逐轮调用正确性与后续奖励"
              },
              {
                "label": "按轮分配优势",
                "input": "局部正确性 + 门控后的未来价值",
                "output": "当前轮生成 token 的策略梯度"
              }
            ],
            "sections": [
              {
                "title": "工具接口怎样成为训练环境",
                "paragraphs": [
                  "一个工具定义说明名称、用途和参数；可训练环境还要实现执行效果。查询应返回当前记录，修改应改变状态，后续查询应能看到这个变化。有了连续的状态转移，Agent 才能练习依赖前一步结果的操作。",
                  "ToolVerse 从 schema 生成 Python 工具与字典数据库，并通过语法和单元测试筛选，形成可重复交互的 mock 环境。理解这层实现，才能知道训练反馈来自什么状态与规则。"
                ]
              },
              {
                "title": "依赖图把长任务串起来",
                "paragraphs": [
                  "论文用工具依赖图表示参数依赖与操作前后关系。DUS 从前置条件已满足的节点采样，执行后逐步解锁后继；再将轨迹落到数据库状态，生成任务并回放验证。",
                  "例如查询拿到记录 ID，后续才能按这个 ID 修改记录。长任务的难度因此包含两部分：选对当前工具，以及保留它产生的结果供之后使用。看依赖图时，沿着参数的来源和去向追踪，比只数调用次数更能说明任务复杂度。"
                ]
              },
              {
                "title": "每一轮怎样获得正确性反馈",
                "paragraphs": [
                  "Golden Trace 给出每轮所需的工具调用。奖励依据生成结果是否覆盖这些工具 JSON，匹配工具名称与参数；同轮中满足依赖关系的调用顺序可以变化。",
                  "这种反馈把检查点放在中间过程。结果错时，可以看是查错对象、参数来自错误记录，还是缺少某个必要操作。逐轮反馈也要求参考轨迹和环境规则保持一致：调用结构可检查，状态效果同样需要可回放验证。"
                ]
              },
              {
                "title": "TARA 同时看当前与后续贡献",
                "paragraphs": [
                  "TARA 先在同组轨迹的同一轮比较正确性，得到局部优势；再对后续奖励折扣求和，经当前正确性门控后做组内标准化。两项加权合成，分配给这一轮生成的 token。",
                  "直观地说，当前调用既要做对，也要为后续创造有效状态。门控作用在未来价值计算之前：当前步骤错误，其原始未来价值归零；之后经过组内标准化，得到的相对优势仍可能为负。这样能解释公式中每个运算放在什么位置。"
                ]
              },
              {
                "title": "把环境、任务和算法分开比较",
                "paragraphs": [
                  "理解 Agent RL 的提升，可以分别改变三项：工具环境覆盖了多少种状态，任务需要多深的依赖链，训练信号细到整条轨迹还是每一轮。实验固定其中两项，再改变另一项，较容易判断收益从哪里产生。",
                  "同时看执行成功率、无效调用数和完成所需轮数。环境更多可能帮助迁移，依赖更深可以练习状态衔接，逐轮信号则改善奖励分配；这三个方向共同构成训练系统。"
                ]
              }
            ],
            "takeaway": "ToolVerse 将 Agent RL 拆成三个可以理解的环节：实现环境状态，生成有依赖的任务，把反馈分配到每一轮动作。",
            "sources": [
              {
                "title": "ToolVerse · 原论文 v1，2026-07-17",
                "url": "https://arxiv.org/html/2607.15660v1",
                "focus": "图 1–2；§3.1 环境；§3.2 依赖图与 DUS；§3.3 TARA；附录 B 的验证细节"
              }
            ]
          },
          {
            "id": "agent-scaling",
            "title": "Agent Scaling：按任务依赖关系组织多 Agent",
            "kicker": "2025.12 首稿 · 2026.04 v3 · 协作拓扑与计算预算",
            "figureId": "agent-scaling",
            "summary": "把多 Agent 看成信息如何流动的系统：谁独立探索、谁汇总结果、谁核对冲突。论文在统一评估条件下比较五种组织方式，研究协作与任务结构的关系。",
            "specs": {
              "columns": [
                "观察维度",
                "阅读含义"
              ],
              "rows": [
                [
                  "组织方式",
                  "单 Agent、独立、集中式、去中心化、混合式"
                ],
                [
                  "任务条件",
                  "多步环境交互，涵盖检索、规划、工具与代码任务"
                ],
                [
                  "控制变量",
                  "模型、工具、提示与计算预算按实验设置对齐"
                ],
                [
                  "结果指标",
                  "任务完成、调用与 token 开销、信息传递及错误传播"
                ],
                [
                  "阅读版本",
                  "v3 扩展至六类基准；原论文与代码更新记录均提供来源"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "识别依赖",
                "input": "目标、子任务和共享状态",
                "output": "可并行分支与必须串行的步骤"
              },
              {
                "label": "选择拓扑",
                "input": "分支关系与信息汇总需求",
                "output": "独立、协调者或同行通信结构"
              },
              {
                "label": "运行与汇合",
                "input": "工具反馈和成员消息",
                "output": "合并结果，检查冲突与遗漏"
              },
              {
                "label": "比较系统",
                "input": "完成结果和资源记录",
                "output": "同预算下的效果与成本"
              }
            ],
            "sections": [
              {
                "title": "先读拓扑，再读模型数量",
                "paragraphs": [
                  "多 Agent 的基本变化，是把一个连续上下文拆成多个工作上下文。每个成员只能依据自己收到的信息行动，成员之间通过消息交换结果。拓扑描述消息从哪里来、经过谁、最后怎样汇合。",
                  "论文比较五种结构。独立式分别求解再汇总；集中式由协调者分配与整合；去中心化让成员直接交流；混合式结合协调者与成员交流。单 Agent 提供一个共享历史的对照。"
                ]
              },
              {
                "title": "并行性来自任务本身的结构",
                "paragraphs": [
                  "若几个子问题各自有清楚的输入和输出，就能分别推进，再把结果合并。若下一步必须读取上一步刚产生的状态，就要保留顺序。先画出依赖关系，可以看出哪些工作适合交给不同成员。",
                  "Google Research 的解读强调任务与架构的匹配：独立调查的信息分支容易利用并行探索，紧密依赖的连续操作更需要完整状态。把它理解为信息分工，便能解释同一组模型在不同任务上的表现差异。"
                ]
              },
              {
                "title": "协调者做的是分配、整合和核对",
                "paragraphs": [
                  "有效的交接应包含结论、依据、涉及的状态和待解决问题。协调者收到材料后，要把重复信息合并，把矛盾交回核对，再判断全局目标是否完成。这个过程消耗计算，也会改变下一轮各成员能看到的信息。",
                  "可以沿通信箭头检查一条结论：它来自哪个工具结果，经过怎样的摘要，最终由谁使用。若多个成员共享可变环境，还要记录修改顺序和当前版本；这样汇合时才能对齐同一时刻的状态。"
                ]
              },
              {
                "title": "同预算比较，才能读懂协作效果",
                "paragraphs": [
                  "论文把架构放到匹配的实验设置中比较，并记录完成质量与协作开销。阅读时先看总预算怎样分给成员，再看消息轮数、工具访问和任务结束条件。计算投入变化会同时影响探索范围和整合时间。",
                  "实际比较可以固定模型、工具和总预算，依次更换信息流结构。分别记录成功率、总耗时、token、重复调用和结果冲突。这样的指标组合能回答：增加的探索带来了多少有效信息，整合它又花了多少资源。"
                ]
              }
            ],
            "takeaway": "多 Agent 的设计对象是依赖关系和信息流。先明确各自做什么、交换什么、由谁核对，再比较同预算下的任务结果。",
            "sources": [
              {
                "title": "Agent Scaling · 原论文 v3",
                "url": "https://arxiv.org/html/2512.08296v3",
                "focus": "§3 体系定义；§4 与附录 E 的架构、基准及评估设置"
              },
              {
                "title": "Google Research · 作者解读",
                "url": "https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/",
                "focus": "任务可分解性、协调结构与工具执行开销"
              },
              {
                "title": "Agent Scaling · 官方实现",
                "url": "https://github.com/ybkim95/agent-scaling",
                "focus": "架构配置、评估流程及分析脚本更新记录"
              }
            ]
          }
        ]
      },
      "comparison": {
        "headers": [
          "改进位置",
          "发生的变化",
          "代表方法"
        ],
        "rows": [
          [
            "工作上下文",
            "压缩、合并并更新可见状态",
            "AgentFold"
          ],
          [
            "模型参数",
            "任务奖励同时训练摘要与执行",
            "CompactionRL"
          ],
          [
            "环境与奖励",
            "构造依赖任务并分配逐轮优势",
            "ToolVerse"
          ],
          [
            "系统拓扑",
            "安排分工、通信、汇合与核对",
            "Agent Scaling"
          ]
        ]
      }
    }
  },
  {
    "id": "llm-inference",
    "category": "llm",
    "track": "foundation",
    "title": "大模型怎样跑起来：缓存、量化与 MoE",
    "subtitle": "从显存账本到多模态输入与机器人动作",
    "lead": "模型参数量只决定推理成本的一部分。上下文、并发数、KV 头数、数值精度和执行调度都会改变实际资源需求。先算一笔可核对的内存账，再讨论系统优化与多模态扩展。",
    "level": "基础实作",
    "prerequisites": "Python、矩阵乘法、概率与梯度的基本概念",
    "objectives": [
      "1. Prefill 和 Decode 做的工作不同",
      "2. 手算一次 KV Cache",
      "3. 用代码算内存并验证缓存等价性",
      "4. 量化、MoE 与调度分别解决什么",
      "5. 从文字 Token 走向 VLM 与 VLA"
    ],
    "sections": [
      {
        "title": "1. Prefill 和 Decode 做的工作不同",
        "paragraphs": [
          "Prefill 一次处理输入提示的所有 token，计算各层表示及 K、V；Decode 每次处理新生成的 token，读取已有 K、V 并追加新缓存。两阶段都执行模型层，但矩阵形状不同，优化重点也不同。",
          "因果结构保证旧 token 的表示不会因未来 token 到来而变化，因此过去各层的 K、V 可以复用。每一步仍需计算新 query 与允许读取的 key 的关系。缓存省掉的是旧 token 的重复投影和前层计算，并没有让全部注意力读取消失。",
          "测性能时同时记录首 token 延迟、后续 token 间隔和总吞吐量。长输入会增加 prefill 时间，长输出会积累 decode 时间，多请求并发又影响缓存容量与调度。一个 tokens/s 数字难以覆盖这些不同负载。"
        ]
      },
      {
        "title": "2. 手算一次 KV Cache",
        "paragraphs": [
          "标准注意力层的缓存包含 K 与 V 两份。batch B=2、层数 L=32、上下文 T=8192、KV 头数 H_kv=8、每头 d_h=128、FP16 每元素 2 字节，合计恰好 2 GiB。若其他项不变，KV 头数变成 32，缓存增到 8 GiB。",
          "GQA 让多组 query 共享较少的 KV 头，因此减少缓存；计算时要区分 query heads 与 KV heads。实际预算还应加入模型权重、激活、临时工作区和缓存管理开销。滑动窗口、MLA、混合线性注意力等结构需要按它们各层的真实缓存形状分别计算。"
        ],
        "formula": "KV bytes = 2 × B × L × T × H_kv × d_h × bytes_per_element"
      },
      {
        "title": "3. 用代码算内存并验证缓存等价性",
        "paragraphs": [
          "7B 参数的 FP16 权重约 13.039 GiB，理想 4 bit 存储约 3.260 GiB。量化还需要 scale、分组元数据等开销。下面用对称 4 bit 的整数范围 −7 到 7 演示量化误差，再检查单头缓存计算与整段因果注意力输出相同。"
        ],
        "code": "import numpy as np\nGiB = 2**30\nparams = 7_000_000_000\nprint(\"weights FP16 GiB:\", round(params*2/GiB, 3))\nprint(\"weights INT4 ideal GiB:\", round(params*0.5/GiB, 3))\ndef kv_bytes(batch, layers, length, kv_heads, head_dim, elem_bytes=2):\n    return 2*batch*layers*length*kv_heads*head_dim*elem_bytes\nprint(\"GQA KV GiB:\", kv_bytes(2,32,8192,8,128)/GiB)\nprint(\"MHA KV GiB:\", kv_bytes(2,32,8192,32,128)/GiB)\nw = np.array([-1., -.3, .1, .8])\nscale = np.max(np.abs(w))/7\nq = np.clip(np.round(w/scale), -7, 7).astype(np.int8)\nprint(\"int4 values:\", q.tolist())\nprint(\"max quantization error:\", round(float(np.max(np.abs(w-q*scale))), 6))\n# 单头、单位投影：缓存后的逐步计算与整段因果计算一致\nx = np.arange(12, dtype=float).reshape(3,4)/10\ndef softmax(a):\n    e = np.exp(a-a.max(axis=-1,keepdims=True))\n    return e/e.sum(axis=-1,keepdims=True)\nscores = x@x.T/2\nmask = np.triu(np.ones((3,3),bool),1)\nfull = softmax(np.where(mask,-np.inf,scores))@x\nkeys, values, incremental = [], [], []\nfor token in x:\n    keys.append(token); values.append(token)\n    p = softmax(token@np.array(keys).T/2)\n    incremental.append(p@np.array(values))\nprint(\"cached equals full:\", np.allclose(full, incremental))\n",
        "codeLanguage": "python",
        "expected": "weights FP16 GiB: 13.039\nweights INT4 ideal GiB: 3.26\nGQA KV GiB: 2.0\nMHA KV GiB: 8.0\nint4 values: [-7, -2, 1, 6]\nmax quantization error: 0.057143\ncached equals full: True"
      },
      {
        "title": "4. 量化、MoE 与调度分别解决什么",
        "paragraphs": [
          "量化降低权重或缓存的存储精度，适合减少内存与带宽压力；实际速度取决于是否有匹配的计算内核。示例把每个数除以 scale、四舍五入、再乘回 scale，误差来自落到离散格点上。用分组 scale 可以让局部范围更贴合数据。",
          "MoE 把部分前馈层替换为多个专家，并由路由器为每个 token 选择少数专家。总参数量决定需要保存哪些专家权重，激活参数量描述一次计算选用了多少；二者不能混为显存与 FLOPs 的同一个指标。多卡部署还要计入 token 路由和专家通信。",
          "连续批处理让完成的请求离开、等待的请求进入；分页缓存改善不同长度请求的缓存管理；推测解码先产生候选，再由目标模型验证。这些方法可以组合，但要固定输入输出长度与并发数进行比较。研究专题将继续拆解混合注意力与稀疏检索。"
        ]
      },
      {
        "title": "5. 从文字 Token 走向 VLM 与 VLA",
        "paragraphs": [
          "VLM 常把图像编码为视觉特征，再通过投影或融合机制送入语言骨干。CLIP 的对比学习帮助理解图文表示如何对齐；生成式 VLM 进一步根据图像与指令生成答案。视觉 token 数增加后，也要计入上下文与缓存账本。",
          "VLA 在感知和语言基础上预测动作：有的方法把动作离散化成 token，也有方法接连续动作头或扩散、流匹配模块。以 OpenVLA 为入口，重点追踪图像如何编码、动作怎样归一化和反归一化、预测周期怎样连接控制频率。",
          "假设每帧编码 256 个视觉 token，输入四帧就新增 1024 个 token。先用缓存公式算其代价，再结合机器人控制周期决定保留几帧、多久更新一次动作。表示学习、推理系统与运动控制由此连到同一个设计问题上。"
        ]
      }
    ],
    "exercise": {
      "question": "同一个 GQA 模型把上下文翻倍、并发也翻倍，标准 KV 内存如何变化？4 bit 权重会自动让 FP16 KV 变小吗？",
      "answer": "KV 对上下文和并发均为线性关系，因此变成原来的四倍。权重量化与 KV 量化是不同设置；仅把权重改为 4 bit，FP16 KV 的元素大小仍是 2 字节。"
    },
    "sources": [
      {
        "title": "Hugging Face Cache explanation",
        "url": "https://huggingface.co/docs/transformers/en/cache_explanation"
      },
      {
        "title": "Hugging Face Cache strategies",
        "url": "https://huggingface.co/docs/transformers/kv_cache"
      },
      {
        "title": "Bitsandbytes quantization",
        "url": "https://huggingface.co/docs/transformers/quantization/bitsandbytes"
      },
      {
        "title": "CLIP 原论文",
        "url": "https://arxiv.org/abs/2103.00020"
      },
      {
        "title": "OpenVLA 项目与论文",
        "url": "https://openvla.github.io/"
      }
    ],
    "resourceIds": [
      "cs336",
      "clip",
      "openvla",
      "hf-kv-cache"
    ],
    "taskTitle": "7B 权重加 8k 上下文，到底占多少内存？",
    "quickSteps": [
      {
        "title": "计算权重与缓存",
        "text": "用 Python 3 + NumPy 运行代码，对比 FP16/INT4 权重和 GQA/MHA 缓存。"
      },
      {
        "title": "改变一个变量",
        "text": "将 kv_bytes 的 batch 从 2 改成 4，其他不变；观察缓存变成两倍。"
      },
      {
        "title": "核对输出误差",
        "text": "查看量化误差和 cached equals full；缓存复用应保持本例的注意力输出一致。"
      }
    ],
    "quickResult": "FP16 权重约 13.039 GiB；指定配置的 GQA KV 为 2 GiB、MHA 为 8 GiB；cached equals full 为 True。",
    "knowledge": {
      "id": "llm-inference",
      "category": "llm",
      "direction": "systems",
      "title": "推理执行与资源开销",
      "summary": "大模型推理先处理提示，再逐步生成；权重、缓存、临时计算和并发调度共同决定内存需求、响应延迟与吞吐量。",
      "essentials": [
        {
          "title": "输入提示与后续生成为什么分开计算？",
          "text": "缓存复用来自因果不变性，速度差异来自每次参与运算的词元数量。",
          "paragraphs": [
            "预填充阶段同时处理长度为 T 的提示，各位置生成查询、键和值。解码阶段只处理新增词元，但新查询仍需要与历史键匹配。过去位置在因果模型中不会因为未来词元出现而改变，因此旧键值可复用；缓存节省了旧输入的重复投影和层间计算，没有取消对历史信息的读取。",
            "对标准密集注意力，预填充的查询与键形成二维位置矩阵，注意力部分随长度近似平方增长；单步解码只有一行新查询，读取历史的部分随已有长度线性增长。每层的投影与前馈还有模型宽度相关成本，实际瓶颈也受批次、带宽和内核影响，因此理论项需要与实测分开。"
          ],
          "equation": {
            "latex": "C_{\\rm prefill}^{\\rm attn}=O(LT^2d),\\qquad C_{\\rm decode}^{\\rm attn}=O(LTd)",
            "plain": "标准密集注意力：预填充 O(LT²d)，单步解码 O(LTd)",
            "terms": [
              {
                "symbol": "L",
                "meaning": "层数"
              },
              {
                "symbol": "T",
                "meaning": "提示或已有历史长度"
              },
              {
                "symbol": "d",
                "meaning": "总注意力宽度；这里仅统计注意力矩阵运算部分"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"标准密集注意力：预填充 O(LT²d)，单步解码 O(LTd)\"><mrow><msubsup><mi>C</mi><mrow><mi mathvariant=\"normal\">p</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">l</mi></mrow><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">n</mi></mrow></msubsup><mo>=</mo><mi>O</mi><mo stretchy=\"false\">(</mo><mi>L</mi><msup><mi>T</mi><mn>2</mn></msup><mi>d</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msubsup><mi>C</mi><mrow><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">d</mi><mi mathvariant=\"normal\">e</mi></mrow><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">n</mi></mrow></msubsup><mo>=</mo><mi>O</mi><mo stretchy=\"false\">(</mo><mi>L</mi><mi>T</mi><mi>d</mi><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "C_{\\rm prefill}^{\\rm attn}=O(LT^2d),\\qquad C_{\\rm decode}^{\\rm attn}=O(LTd)"
          },
          "plain": [
            "模型先一次处理整段提示，计算各层的键和值，这一步叫预填充。随后每次只输入新生成的词元，同时读取已保存的历史，这一步叫解码；两阶段处理的词元数量不同。",
            "因果模型中，未来词元出现后，过去位置的表示保持不变，因此旧键值可以重复使用。KV 缓存就是保存这些计算结果，让模型把每轮主要计算集中到新词元和必要的历史读取上。"
          ]
        },
        {
          "title": "长上下文与多人同时使用怎样占用内存？",
          "text": "缓存容量由请求长度和键值形状决定，不能直接从模型参数量推出。",
          "paragraphs": [
            "每一层为每个请求保存历史位置的键和值，因此有两份张量。逐项相乘：并发数、层数、历史长度、键值头数、每头维度、每元素字节数，再乘二。分组查询注意力让多个查询头共享键值头，所以缓存计算使用键值头数，而不是查询头数，混淆二者会明显高估缓存。",
            "长度不等的请求可以把并发乘长度替换为各请求长度之和。实际总内存还需加入权重、激活、临时工作区和分配管理开销。公式使用字节，转成 GiB 要除以二的三十次方；十进制 GB 则除以十亿。滑动窗口、压缩键值或递归混合层应按真实保留状态分别计算。"
          ],
          "equation": {
            "latex": "M_{\\rm KV}=2BLTH_{\\rm KV}d_hb\\quad\\text{bytes},\\qquad M_{\\rm GiB}=M_{\\rm bytes}/2^{30}",
            "plain": "KV 字节数=2×B×L×T×H_KV×d_h×b；GiB=字节数/2³⁰",
            "terms": [
              {
                "symbol": "B,L,T",
                "meaning": "并发请求数、层数、历史长度"
              },
              {
                "symbol": "H_KV,d_h",
                "meaning": "键值头数与每头维度"
              },
              {
                "symbol": "b",
                "meaning": "每个缓存元素占用的字节数"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"KV 字节数=2×B×L×T×H_KV×d_h×b；GiB=字节数/2³⁰\"><mrow><msub><mi>M</mi><mrow><mi mathvariant=\"normal\">K</mi><mi mathvariant=\"normal\">V</mi></mrow></msub><mo>=</mo><mn>2</mn><mi>B</mi><mi>L</mi><mi>T</mi><msub><mi>H</mi><mrow><mi mathvariant=\"normal\">K</mi><mi mathvariant=\"normal\">V</mi></mrow></msub><msub><mi>d</mi><mi>h</mi></msub><mi>b</mi><mspace width=\"1em\" /><mtext>bytes</mtext><mo>,</mo><mspace width=\"2em\" /><msub><mi>M</mi><mrow><mi mathvariant=\"normal\">G</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">B</mi></mrow></msub><mo>=</mo><msub><mi>M</mi><mrow><mi mathvariant=\"normal\">b</mi><mi mathvariant=\"normal\">y</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">s</mi></mrow></msub><mo>/</mo><msup><mn>2</mn><mrow><mn>30</mn></mrow></msup></mrow></math>",
            "mathmlSource": "M_{\\rm KV}=2BLTH_{\\rm KV}d_hb\\quad\\text{bytes},\\qquad M_{\\rm GiB}=M_{\\rm bytes}/2^{30}"
          },
          "worked": {
            "title": "一笔完整乘法",
            "text": "B=2、L=32、T=8192、H_KV=8、d_h=128、FP16 的 b=2，乘积为 2147483648 字节，恰好 2 GiB。"
          },
          "plain": [
            "每个请求、每一层、每个历史位置都要保存键和值。上下文越长、并发请求越多，缓存就越大；键值头数和每个数的字节数也会影响容量，因此需要按实际张量形状计算。",
            "模型权重保存已学到的参数，缓存保存当前请求的历史，两者共同占用内存。算出字节数后统一换算成所需单位，再加入计算工作区，就能判断当前模型支持多少长度与并发。"
          ]
        },
        {
          "title": "量化和请求调度分别怎样改善运行？",
          "text": "量化降低所选张量的存储开销；实际速度还取决于计算内核、访存和请求负载。",
          "paragraphs": [
            "对称量化用一个缩放因子把浮点权重映射到有限整数，再用整数乘缩放因子近似还原。未发生截断时，四舍五入误差受半个量化步长约束；分组缩放让不同范围的权重各自使用合适步长。权重量化与缓存量化是独立选择，此外还需要保存缩放因子等元数据。",
            "推理速度是否改善还取决于设备是否有匹配的低精度计算内核，以及反量化和数据搬运成本。连续批处理则在解码轮次让完成请求退出、新请求进入，提高设备利用率。比较方案时同时看首词元延迟、后续词元间隔和吞吐量，并明确输入输出长度与并发配置。"
          ],
          "equation": {
            "latex": "q=\\operatorname{round}(w/s),\\qquad\\hat w=sq,\\qquad|w-\\hat w|\\le s/2\\;\\text{(without clipping)}",
            "plain": "q=round(w/s)，还原 ŵ=sq；未截断时误差不超过 s/2",
            "terms": [
              {
                "symbol": "w",
                "meaning": "原始权重"
              },
              {
                "symbol": "s",
                "meaning": "量化步长"
              },
              {
                "symbol": "q",
                "meaning": "存储的整数；超出整数范围时还需截断"
              },
              {
                "symbol": "ŵ",
                "meaning": "重建的近似权重"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"q=round(w/s)，还原 ŵ=sq；未截断时误差不超过 s/2\"><mrow><mi>q</mi><mo>=</mo><mo>round</mo><mo stretchy=\"false\">(</mo><mi>w</mi><mo>/</mo><mi>s</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><mover accent=\"true\"><mi>w</mi><mo>^</mo></mover><mo>=</mo><mi>s</mi><mi>q</mi><mo>,</mo><mspace width=\"2em\" /><mo stretchy=\"false\">|</mo><mi>w</mi><mo>−</mo><mover accent=\"true\"><mi>w</mi><mo>^</mo></mover><mo stretchy=\"false\">|</mo><mo>≤</mo><mi>s</mi><mo>/</mo><mn>2</mn><mspace width=\"0.278em\" /><mtext>(without clipping)</mtext></mrow></math>",
            "mathmlSource": "q=\\operatorname{round}(w/s),\\qquad\\hat w=sq,\\qquad|w-\\hat w|\\le s/2\\;\\text{(without clipping)}"
          },
          "decision": {
            "title": "先判断受限对象",
            "text": "权重放不下时检查权重量化；长上下文并发受限时检查缓存；设备利用率低时再看批处理与调度。"
          },
          "plain": [
            "量化用较少的位数保存数值，通过缩放近似原来的浮点权重或缓存，减少存储与数据搬运。它会引入数值误差，因此需要结合实际输出质量和设备支持的计算方式选择精度。",
            "请求调度安排哪些输入一起计算，并让已经完成的请求及时退出、新请求进入。观察首词元等待、后续输出间隔和总吞吐量，可以分清是内存、计算效率还是调度限制了体验。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "输入 → 预填充",
          "text": "批量计算输入表示与键值缓存"
        },
        {
          "label": "新增词元 → 解码",
          "text": "读取旧缓存并追加新状态"
        },
        {
          "label": "请求集合 → 调度",
          "text": "在内存与计算预算中安排执行"
        }
      ],
      "connections": [
        "llm-hybrid-multimodal",
        "multimodal-video"
      ],
      "sources": [
        {
          "title": "Hugging Face · How caching works",
          "url": "https://huggingface.co/docs/transformers/en/cache_explanation",
          "focus": "Attention matrices 与 Cache class：缓存追加和历史复用"
        },
        {
          "title": "Hugging Face · Bitsandbytes",
          "url": "https://huggingface.co/docs/transformers/quantization/bitsandbytes",
          "focus": "8-bit 与 4-bit 量化部分：低精度权重和计算设置"
        },
        {
          "title": "Hugging Face · Continuous batching",
          "url": "https://huggingface.co/docs/transformers/continuous_batching_architecture",
          "focus": "架构说明中的请求调度与缓存管理"
        }
      ],
      "examplePurpose": "内存计算区分权重和缓存；量化误差与缓存等价性说明压缩数值和复用结果的区别。",
      "flow": {
        "title": "带 KV 缓存的生成：提示怎样逐步变成完整回答",
        "steps": [
          {
            "label": "预填充提示",
            "input": "提示词元编号：T 个整数；模型权重",
            "operation": "一次处理全部提示，在每层计算各位置的表示并保存键和值。利用提示最后位置的输出预测回答的第一个词元，同时建立后续生成可反复读取的历史状态，准备进入逐步解码。",
            "output": "各层 K/V 缓存与首词元概率，送入选择步骤"
          },
          {
            "label": "选择下个词元",
            "input": "词表概率分布与生成设置",
            "operation": "根据当前概率选择一个词元，可以取最高概率项，也可以按分布采样。将选中的编号加入回答记录，再送回模型作为下一轮的新输入，使生成内容逐步成为自己的后续上下文。",
            "output": "一个新词元编号，送入带缓存的解码计算"
          },
          {
            "label": "读取追加缓存",
            "input": "新词元编号与各层已有 K/V 缓存",
            "operation": "为新词元计算查询、键和值，让它读取过去缓存中的信息，再把自己的键和值追加到历史。旧位置的结果继续复用，新位置经后续层处理后产生下一轮词表概率，推动回答继续展开。",
            "output": "增长后的缓存与下一词元概率，进入循环"
          },
          {
            "label": "循环输出回答",
            "input": "后续词元概率、当前缓存与停止条件",
            "operation": "重复词元选择和带缓存的解码，将词元逐步转换为可显示文字。达到结束标记或设定长度后结束本次请求，并释放它占用的工作状态，使计算资源可以继续服务其他输入。",
            "output": "完整回答与可释放的请求缓存"
          }
        ],
        "caption": "图中采用标准自回归生成；解码循环复用旧键值，并随新词元追加缓存。"
      },
      "figures": [],
      "diagrams": [
        {
          "id": "llm-inference-prefill-decode",
          "file": "llm-inference-prefill-decode.svg",
          "guideId": "llm-inference",
          "sectionIndex": 0,
          "title": "预填充一次计算提示，解码复用旧键和值",
          "caption": "预填充计算完整提示；每次解码读取旧缓存并追加一个新位置。",
          "alt": "左侧四乘四因果矩阵表示提示预填充，右侧两行缓存中四个旧位置和一个新位置表示解码。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-inference-prefill-decode.svg"
        },
        {
          "id": "llm-inference-cache-capacity",
          "file": "llm-inference-cache-capacity.svg",
          "guideId": "llm-inference",
          "sectionIndex": 1,
          "title": "KV 缓存随上下文长度线性增长",
          "caption": "固定层数、头数和精度后，上下文从 2048 翻倍到 4096，缓存也从 0.25 翻倍到 0.5 GiB。",
          "alt": "KV 缓存字节公式与三根长度柱，分别表示两千零四十八、四千零九十六和八千一百九十二词元的容量。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-inference-cache-capacity.svg"
        }
      ]
    }
  },
  {
    "id": "llm-hybrid-multimodal",
    "category": "llm",
    "track": "frontier",
    "title": "长上下文的结构变化：递归记忆、稀疏注意力与多模态",
    "subtitle": "以 Qwen3.8-Flash-Next 为入口，分析模型怎样保留历史",
    "lead": "当文本、图像和视频共同进入模型，历史序列很快变长。标准注意力保留逐 token 的 K、V，递归结构把过去压进有限状态，稀疏注意力只读取挑选出的历史。2026 年的混合架构把这些机制放在同一个模型里。",
    "level": "研究专题",
    "prerequisites": "先阅读本板块的 Attention、后训练、RAG 与推理系统基础实作",
    "objectives": [
      "1. 先画出三种记忆机制的差别",
      "2. 索引器如何改变注意力读取",
      "3. 运行一个选块实验，再计算混合缓存",
      "4. 设计实验：远处细节与持续状态要分别测",
      "5. 从原生多模态走到具身模型"
    ],
    "sections": [
      {
        "title": "1. 先画出三种记忆机制的差别",
        "paragraphs": [
          "密集注意力让新 query 可以读取所有历史 key；缓存随序列长度增长，长序列还增加读取成本。递归状态每步更新固定大小的矩阵，把历史压进状态；它的记忆容量由状态形状决定。稀疏注意力保留选择性读取，用索引器寻找值得展开的部分。",
          "Qwen3.8-Flash-Next 于 2026 年 8 月 26 日发布。官方仓库描述 Gated DeltaNet 与 Qwen Sparse Attention 的混合：前者压缩历史，后者以轻量索引器选择微块。它还使用四分支门控残差与 N-gram embedding，并将模型定位为多模态 MoE。",
          "读这类架构时先问：哪一层保留什么状态？状态能否精确找回旧 token？新 token 需要读取多少历史？这样可以把参数量、缓存量和每步计算量分别列出，而不会把所有优化都归结为“模型更小”。"
        ]
      },
      {
        "title": "2. 索引器如何改变注意力读取",
        "paragraphs": [
          "假设历史有 32768 个 token，每 16 个组成一个块，共 2048 块。索引器先给块打分，选 64 块后精算其中 1024 个 token 的注意力。选择阶段和精算阶段都有成本；这个算例只解释读取范围，实际加速要用内核计时。",
          "下方玩具索引器用块内最大 logit 来选块。真实索引器通常使用更低维的表示学习相关性；如果先算完整大矩阵再丢弃大部分项，就没有获得预期的计算节省。",
          "稀疏输出在保留的 token 上重新归一化，因此与密集结果有差别。关键实验是研究被遗漏的注意力质量：选更多块、改变块大小、保留近期窗口，分别怎样影响误差与任务表现。"
        ]
      },
      {
        "title": "3. 运行一个选块实验，再计算混合缓存",
        "paragraphs": [
          "代码保留四个块中的两个，并比较稀疏输出与密集输出。第二部分用一套明确的教学配置算缓存：32 层全部保留 KV，与 8 层保留 KV、24 层保留递归矩阵状态的情况。这里的配比用于手算，复现具体模型时应读取其真实配置。"
        ],
        "code": "import numpy as np\n# 单个 query 的教学例子：按两 token 一组选择微块\nscores = np.array([.1,.2,1.2,1.4,3.0,2.8,.4,.3])\nvalues = np.array([0.,0.,1.,1.,2.,2.,-1.,-1.])\ndef softmax(s):\n    e=np.exp(s-s.max()); return e/e.sum()\ndense = softmax(scores)@values\nblocks = scores.reshape(4,2)\n# 教学 indexer 直接用块内最大 logit；真实模型需单独学习轻量索引器\nkeep_blocks = np.argsort(blocks.max(axis=1))[-2:]\nkeep = np.sort(np.concatenate([np.arange(i*2,i*2+2) for i in keep_blocks]))\nsparse = softmax(scores[keep])@values[keep]\nprint(\"selected tokens:\", keep.tolist())\nprint(\"dense:\", round(float(dense),6))\nprint(\"sparse:\", round(float(sparse),6))\nprint(\"abs error:\", round(float(abs(dense-sparse)),6))\n# 算关键缓存规模，不把示例配比等同于某个已发布模型\nT,L,heads,dim,bytes_per = 32768,32,8,128,2\nfull_kv = 2*L*T*heads*dim*bytes_per\n# 假设 8 层保留 KV，另 24 层每头保存 d×d 的 FP16 递归状态\nhybrid = 2*8*T*heads*dim*bytes_per + 24*heads*dim*dim*bytes_per\nprint(\"full KV GiB:\", round(full_kv/2**30,6))\nprint(\"illustrative hybrid GiB:\", round(hybrid/2**30,6))\n",
        "codeLanguage": "python",
        "expected": "selected tokens: [2, 3, 4, 5]\ndense: 1.581171\nsparse: 1.832018\nabs error: 0.250847\nfull KV GiB: 4.0\nillustrative hybrid GiB: 1.005859"
      },
      {
        "title": "4. 设计实验：远处细节与持续状态要分别测",
        "paragraphs": [
          "准备两类合成任务。第一类在很早位置插入随机键值对，末尾要求精确取回；第二类持续输入“增加、减少、覆盖”操作，末尾询问最终状态。前者测试可定位的细节，后者测试状态累积，能观察不同记忆机制各自擅长什么。",
          "对长度 2k、8k、32k，分别记录准确率、峰值内存、prefill 延迟和每步 decode 延迟。固定总参数或激活计算中的一种比较口径，同时报告另一项；另列索引器成本、保留块数和递归状态尺寸。",
          "再做三个消融：移除远处块、只保留近期窗口、关闭递归分支。若精确取回显著下降但状态累积保持，说明局部窗口或压缩状态不足以替代远处的精确读取。这类实验比单一综合分数更能说明组件用途。"
        ]
      },
      {
        "title": "5. 从原生多模态走到具身模型",
        "paragraphs": [
          "图像与视频进入同一骨干后，需要处理空间位置、时间顺序和文本之间的关联。多帧相同背景可能适合压缩，而决定抓取时刻的短暂变化需要保留。可以把上面的检索任务扩展为“找到哪一帧物体第一次移动”。",
          "对 VLA，还要保存关节状态、相机时间戳、动作历史与控制频率。评估模型时把图文问答能力与动作执行表现分别测量，再分析共享表示是否带来迁移。图像描述正确，并不自动确定动作坐标系和动力学响应。",
          "把这一专题与 KV 缓存一文连起来阅读：缓存公式负责资源账本，混合架构说明记忆如何改变，机器人运动学与标定负责把视觉和语言中的目标落到真实坐标与关节命令。"
        ]
      }
    ],
    "exercise": {
      "question": "稀疏注意力每步只读少量 token，是否必然减少需要保存的全部 KV？",
      "answer": "不必然。若未来 query 仍可能选中任意历史块，系统可能继续保存全部 KV，只在每步少读一部分。减少读取、压缩保存状态和删除历史是三种不同操作，需要分别核算。"
    },
    "sources": [
      {
        "title": "Qwen3.8-Flash-Next 官方架构说明",
        "url": "https://github.com/QwenLM/Qwen3.8-Flash-Next"
      },
      {
        "title": "Qwen3.8-Flash-Next 官方发布，2026-08-26",
        "url": "https://qwen.ai/blog?id=qwen3.8-flash-next"
      },
      {
        "title": "DeepSeek-V3.2 · 稀疏注意力与后训练",
        "url": "https://arxiv.org/abs/2512.02556"
      },
      {
        "title": "OpenVLA 项目",
        "url": "https://openvla.github.io/"
      }
    ],
    "resourceIds": [
      "cs336",
      "clip",
      "openvla"
    ],
    "taskTitle": "Attention 只读取一半历史，输出与缓存怎样变化？",
    "quickSteps": [
      {
        "title": "运行选块例子",
        "text": "用 Python 3 + NumPy 运行，查看选择了哪些 token 和 dense/sparse 两个输出。"
      },
      {
        "title": "提高读取预算",
        "text": "将保留块数从 2 改成 4，abs error 应接近 0；比较读取范围与精度。"
      },
      {
        "title": "核对缓存账本",
        "text": "比较 full KV 与 illustrative hybrid，两种结构按同一长度与层数计算。"
      }
    ],
    "quickResult": "原始选择为 token [2,3,4,5]；稀疏输出出现可测误差；教学配置的缓存从 4 GiB 变为约 1.006 GiB。",
    "knowledge": {
      "id": "llm-hybrid-multimodal",
      "category": "llm",
      "direction": "systems",
      "title": "稀疏注意力与混合架构",
      "summary": "长上下文架构在精确读取历史与压缩记忆之间分配资源；稀疏注意力、递归状态和专家路由分别改变不同计算环节。",
      "essentials": [
        {
          "title": "每次生成怎样减少需要读取的历史？",
          "text": "减少每步读取的历史范围，可以降低长序列注意力成本。",
          "paragraphs": [
            "密集注意力为查询计算所有历史位置的分数，稀疏注意力只在选定位置上精算并重新归一化。选择可以来自固定窗口、预设块结构或学习型索引器。学习型方案通常先用低成本表示估计相关性，再对入选位置使用完整键值。把筛选放在完整分数计算之前，才能减少主要的注意力计算量。",
            "只对入选位置归一化，会改变原本分给其他位置的概率质量，因此稀疏输出一般是近似值。更多保留块通常减少遗漏，但同时增加读取成本。减少读取也不必然减少全部缓存：若未来查询仍可能选到旧位置，其键值仍需保存。模型结构、索引开销与实际访存需要分别核算。"
          ],
          "equation": {
            "latex": "h_i=\\sum_{j\\in\\mathcal S_i}\\frac{\\exp(q_i^\\top k_j/\\sqrt{d_k})}{\\sum_{u\\in\\mathcal S_i}\\exp(q_i^\\top k_u/\\sqrt{d_k})}v_j",
            "plain": "h_i=Σ_{j∈S_i} softmax_{S_i}(q_iᵀk_j/√d_k) v_j",
            "terms": [
              {
                "symbol": "𝒮_i",
                "meaning": "为查询 i 选择的历史位置集合"
              },
              {
                "symbol": "q_i,k_j,v_j",
                "meaning": "查询、键和值"
              },
              {
                "symbol": "softmax 范围",
                "meaning": "只在入选位置上归一化"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"h_i=Σ_{j∈S_i} softmax_{S_i}(q_iᵀk_j/√d_k) v_j\"><mrow><msub><mi>h</mi><mi>i</mi></msub><mo>=</mo><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><msub><mi mathvariant=\"script\">S</mi><mi>i</mi></msub></mrow></munder><mfrac><mrow><mi>exp</mi><mo stretchy=\"false\">(</mo><msubsup><mi>q</mi><mi>i</mi><mo>⊤</mo></msubsup><msub><mi>k</mi><mi>j</mi></msub><mo>/</mo><msqrt><mrow><msub><mi>d</mi><mi>k</mi></msub></mrow></msqrt><mo stretchy=\"false\">)</mo></mrow><mrow><msub><mo>∑</mo><mrow><mi>u</mi><mo>∈</mo><msub><mi mathvariant=\"script\">S</mi><mi>i</mi></msub></mrow></msub><mi>exp</mi><mo stretchy=\"false\">(</mo><msubsup><mi>q</mi><mi>i</mi><mo>⊤</mo></msubsup><msub><mi>k</mi><mi>u</mi></msub><mo>/</mo><msqrt><mrow><msub><mi>d</mi><mi>k</mi></msub></mrow></msqrt><mo stretchy=\"false\">)</mo></mrow></mfrac><msub><mi>v</mi><mi>j</mi></msub></mrow></math>",
            "mathmlSource": "h_i=\\sum_{j\\in\\mathcal S_i}\\frac{\\exp(q_i^\\top k_j/\\sqrt{d_k})}{\\sum_{u\\in\\mathcal S_i}\\exp(q_i^\\top k_u/\\sqrt{d_k})}v_j"
          },
          "plain": [
            "稀疏注意力先挑选与当前问题相关的历史位置，再读取这些位置的详细内容。选择可以依据最近窗口或学习得到的索引，精细计算集中在入选范围，因此长上下文的读取开销可以下降。",
            "入选位置的权重会重新归一化，输出随读取范围变化。更多保留内容通常能减少遗漏，同时增加计算；比较方案时，需要一起观察读取成本和任务表现，找到适合目标长度的范围。"
          ]
        },
        {
          "title": "压缩记忆怎样与直接读取历史配合？",
          "text": "混合架构利用递归压缩的低成本，同时保留部分注意力层的精确访问能力。",
          "paragraphs": [
            "简单线性记忆可以把每次的键和值外积累加到一个矩阵状态，新查询再读取这个状态。其状态大小由特征维度决定，不会因历史变长而无限增加。代价是多条历史共享同一个压缩容器，彼此可能干扰，精确找回某个旧细节比直接保留全部键值更困难。",
            "下面的外积递推只用于说明压缩记忆，不是完整 Gated DeltaNet。更复杂方法会加入遗忘门、误差校正或归一化，使新信息按需写入和旧信息按需衰减。混合架构把这类递归层与注意力层交替安排，让持续状态积累和可定位历史读取分别承担适合自己的信息处理任务。"
          ],
          "equation": {
            "latex": "S_t=\\lambda S_{t-1}+k_tv_t^\\top,\\qquad y_t=S_t^\\top q_t",
            "plain": "教学线性记忆：S_t=λS_(t−1)+k_t v_tᵀ；y_t=S_tᵀ q_t",
            "terms": [
              {
                "symbol": "S_t",
                "meaning": "d_k×d_v 的固定大小状态矩阵"
              },
              {
                "symbol": "λ",
                "meaning": "旧状态保留系数，教学例设 0≤λ≤1"
              },
              {
                "symbol": "k_t,v_t,q_t",
                "meaning": "当前键、值与查询；该式未包含完整门控或归一化"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"教学线性记忆：S_t=λS_(t−1)+k_t v_tᵀ；y_t=S_tᵀ q_t\"><mrow><msub><mi>S</mi><mi>t</mi></msub><mo>=</mo><mi>λ</mi><msub><mi>S</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub><mo>+</mo><msub><mi>k</mi><mi>t</mi></msub><msubsup><mi>v</mi><mi>t</mi><mo>⊤</mo></msubsup><mo>,</mo><mspace width=\"2em\" /><msub><mi>y</mi><mi>t</mi></msub><mo>=</mo><msubsup><mi>S</mi><mi>t</mi><mo>⊤</mo></msubsup><msub><mi>q</mi><mi>t</mi></msub></mrow></math>",
            "mathmlSource": "S_t=\\lambda S_{t-1}+k_tv_t^\\top,\\qquad y_t=S_t^\\top q_t"
          },
          "worked": {
            "title": "状态容量怎样增长",
            "text": "若 d_k=d_v=128，单头状态始终是 16384 个数；标准键值缓存每多一个历史位置会再增加 256 个数。"
          },
          "plain": [
            "递归记忆把新输入不断写入固定大小的状态，后续查询从状态中读取累计信息。它用有限空间保留历史中的规律，状态容量决定了能够同时保存和区分多少信息，适合持续更新的任务。",
            "注意力可以直接定位保存的旧内容，递归状态则持续压缩积累。混合架构把两种层安排在同一模型中，让需要详细回看的位置仍有读取路径，同时让部分历史处理使用较小状态。"
          ]
        },
        {
          "title": "专家路由又把哪些计算交给少数模块？",
          "text": "专家路由减少被激活的前馈参数，注意力与记忆结构决定如何读取历史。",
          "paragraphs": [
            "混合专家层保存多组前馈网络，路由器依据当前词元表示选择少数专家，并对输出加权组合。不同词元可走不同专家，因此模型拥有较大总容量，而每次计算只使用其中一部分。共享层和路由器仍会参与运算，实际激活参数不能只取专家总量除以专家数量。",
            "总参数决定需要存放多少权重，激活参数更接近一次前向的算术规模，但它们都不能单独决定延迟。跨设备发送词元会产生通信，路由不均匀会让部分专家拥堵。Qwen 的混合注意力与 DeepSeek 的稀疏专家设计可以从这两条独立轴理解：一条管历史读取，一条管前馈计算选择。"
          ],
          "equation": {
            "latex": "y=\\sum_{e\\in\\operatorname{TopK}(g(x))}g_e(x)F_e(x),\\quad P_{\\rm total}=P_s+EP_e,\\quad P_{\\rm active}\\approx P_s+kP_e",
            "plain": "MoE 输出=入选专家输出的加权和；总参数=P_shared+E·P_expert；激活参数≈P_shared+k·P_expert",
            "terms": [
              {
                "symbol": "F_e",
                "meaning": "第 e 个专家前馈网络"
              },
              {
                "symbol": "g_e",
                "meaning": "对应路由权重"
              },
              {
                "symbol": "E,k",
                "meaning": "全部专家数与每词元选中专家数"
              },
              {
                "symbol": "P_s,P_e",
                "meaning": "共享参数和每个同规模专家参数，作简化估算"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"MoE 输出=入选专家输出的加权和；总参数=P_shared+E·P_expert；激活参数≈P_shared+k·P_expert\"><mrow><mi>y</mi><mo>=</mo><munder><mo>∑</mo><mrow><mi>e</mi><mo>∈</mo><mo>TopK</mo><mo stretchy=\"false\">(</mo><mi>g</mi><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">)</mo></mrow></munder><msub><mi>g</mi><mi>e</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><msub><mi>F</mi><mi>e</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msub><mi>P</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">l</mi></mrow></msub><mo>=</mo><msub><mi>P</mi><mi>s</mi></msub><mo>+</mo><mi>E</mi><msub><mi>P</mi><mi>e</mi></msub><mo>,</mo><mspace width=\"1em\" /><msub><mi>P</mi><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">v</mi><mi mathvariant=\"normal\">e</mi></mrow></msub><mo>≈</mo><msub><mi>P</mi><mi>s</mi></msub><mo>+</mo><mi>k</mi><msub><mi>P</mi><mi>e</mi></msub></mrow></math>",
            "mathmlSource": "y=\\sum_{e\\in\\operatorname{TopK}(g(x))}g_e(x)F_e(x),\\quad P_{\\rm total}=P_s+EP_e,\\quad P_{\\rm active}\\approx P_s+kP_e"
          },
          "decision": {
            "title": "区分三类节省",
            "text": "稀疏读取减少访问范围，递归状态改变历史存储方式，专家路由减少激活前馈计算；三者可组合，也需要分别测量。"
          },
          "plain": [
            "混合专家把一部分前馈网络换成多组模块，由路由器给每个词元选出少数模块参与计算。不同词元可以使用不同参数组合，模型由此拥有较大总容量，同时控制单次激活的计算量。",
            "全部专家权重需要存放，入选专家负责当前计算，跨设备路由还会产生通信。注意力控制读取哪些历史，专家机制控制使用哪些前馈参数，二者可以配合优化各自对应的开销。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "索引历史 → 少量键值",
          "text": "稀疏注意力控制读取范围"
        },
        {
          "label": "历史更新 → 有限状态",
          "text": "递归机制控制记忆形式"
        },
        {
          "label": "路由词元 → 少量专家",
          "text": "专家机制控制前馈激活计算"
        }
      ],
      "connections": [
        "llm-inference",
        "multimodal-video"
      ],
      "sources": [
        {
          "title": "Qwen3.8-Flash-Next",
          "url": "https://github.com/QwenLM/Qwen3.8-Flash-Next",
          "focus": "Introduction 的 Attention、Embedding 与模型参数说明：GDN + QSA 混合"
        },
        {
          "title": "DeepSeek-V3.2",
          "url": "https://arxiv.org/abs/2512.02556",
          "focus": "DeepSeek Sparse Attention 小节：轻量索引与稀疏读取"
        },
        {
          "title": "DeepSeek-V3",
          "url": "https://arxiv.org/abs/2412.19437",
          "focus": "第 2.1.2 节：DeepSeekMoE 的专家路由与负载均衡"
        }
      ],
      "frontier": {
        "title": "递归记忆与微块索引组合",
        "text": "Qwen3.8-Flash-Next 将 Gated DeltaNet 的历史压缩与 Qwen Sparse Attention 的微块选择组合为混合注意力。",
        "url": "https://github.com/QwenLM/Qwen3.8-Flash-Next",
        "date": "2026.08.26"
      },
      "examplePurpose": "选块输出与缓存账本分别展示稀疏读取的近似误差，以及混合记忆的资源变化。",
      "flow": {
        "title": "按块索引的稀疏注意力：查询怎样读取选中的历史",
        "steps": [
          {
            "label": "组织历史索引",
            "input": "历史 K/V：T 个位置；预定块大小",
            "operation": "将历史位置分成若干块，为每块保存较轻的索引表示，并保留完整键和值的存放位置。索引帮助后续快速判断哪些块值得读取，位置映射则把入选块连接回它们的详细内容。",
            "output": "块索引：J×r；对应的完整 K/V 存储位置"
          },
          {
            "label": "评分候选区块",
            "input": "当前查询的索引表示与 J 个块索引",
            "operation": "用较低成本的匹配给历史块评分，估计它们与当前查询的相关程度。先在轻量表示上缩小范围，可以把后面较昂贵的完整键值读取集中到少数候选块，减少每一步展开的历史内容。",
            "output": "J 个块分数，送入区块选择与精细读取"
          },
          {
            "label": "精算入选内容",
            "input": "块分数、当前查询与完整 K/V 存储",
            "operation": "选择得分较高的块，读取其中的完整键和值，再为当前查询逐项计算精细匹配分数。此时每个入选词元都参与具体比较，使最终输出能够使用实际内容，而由前面的索引控制计算范围。",
            "output": "入选位置的精细分数与值向量，共 M 项"
          },
          {
            "label": "汇集相关表示",
            "input": "M 个精细分数与对应的值向量",
            "operation": "在入选位置中归一化分数，得到总和为一的读取权重，再对值向量加权求和。相关块的内容由此汇入当前表示，输出送给模型后续层，下一查询则重新进行对应的历史选择。",
            "output": "当前查询的输出向量：d_v 维，送入后续层"
          }
        ],
        "caption": "图中演示保留完整历史键值、按块索引后选择性读取的路线；索引范围决定每步展开的内容量。"
      },
      "figures": [
        {
          "id": "mamba",
          "file": "mamba.png",
          "sourceUrl": "https://arxiv.org/pdf/2312.00752v2",
          "paperTitle": "Mamba: Linear-Time Sequence Modeling with Selective State Spaces",
          "authors": "Albert Gu、Tri Dao",
          "year": 2023,
          "figure": "Figure 1",
          "page": 3,
          "alt": "Mamba 原论文选择性状态空间图：当前输入 x_t 生成随输入变化的 B_t、C_t 和步长 Δ_t；它们共同控制旧状态 h_t-1 更新为 h_t，并产生输出 y_t。",
          "reading": [
            "先看橙色横线：上一时刻的状态 h_{t−1} 向右传递，并和当前输入一起更新成 h_t，保存对后续有用的信息。",
            "再看底部蓝线：输入 x_t 产生 B_t、C_t 和 Δ_t。读写与状态变化因此会随当前内容而改变。",
            "最后看右侧绿色分支：C_t 从状态中读出输出 y_t。这个机制把历史压缩进状态，并按新输入选择怎样更新和读取。"
          ],
          "guideIds": [
            "llm-hybrid-multimodal"
          ],
          "context": "2023 年 Mamba 原论文的选择性状态空间机制，用于理解递归记忆与内容相关的状态更新。",
          "width": 1801,
          "height": 680,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/mamba.png"
        }
      ],
      "diagrams": [
        {
          "id": "llm-hybrid-multimodal-sparse-reading",
          "file": "llm-hybrid-multimodal-sparse-reading.svg",
          "guideId": "llm-hybrid-multimodal",
          "sectionIndex": 0,
          "title": "稀疏读取缩小本次计算范围，历史仍可完整保存",
          "caption": "按块挑选将本轮精细读取从十六个位置缩减到八个，存储与读取量分别计算。",
          "alt": "相同十六个历史位置，密集注意力全部读取，稀疏注意力只读取第二和第四个四位置块。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-hybrid-multimodal-sparse-reading.svg"
        },
        {
          "id": "llm-hybrid-multimodal-recurrent-attention",
          "file": "llm-hybrid-multimodal-recurrent-attention.svg",
          "guideId": "llm-hybrid-multimodal",
          "sectionIndex": 1,
          "title": "递归层保留汇总状态，注意力层保留按位置访问",
          "caption": "固定状态持续吸收新输入，逐项缓存允许直接读取旧位置，两种结构可以分层组合。",
          "alt": "左侧两维状态用指数滑动平均吸收输入仍保持两维，右侧按三个位置分别保存历史向量。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/llm-hybrid-multimodal-recurrent-attention.svg"
        }
      ]
    }
  },
  {
    "id": "action-policy-handbook",
    "category": "embodied",
    "title": "从行为克隆到动作生成：BC、ACT 与 Diffusion Policy",
    "subtitle": "把示范切成训练样本，再把预测放回闭环",
    "lead": "一段抓取视频怎样变成训练数据？模型为什么一次预测几十步，却只执行其中几步？从一个能在 CPU 上运行的一维控制实验出发，逐步拆开动作块、扩散与流匹配。",
    "level": "进阶",
    "prerequisites": "Python 数组、均方误差、梯度下降；了解观测和动作的含义。",
    "objectives": [
      "写出观测与未来动作的准确时间对应关系",
      "分清预测长度、执行长度和控制频率",
      "理解动作块、噪声预测和速度场各自学习什么"
    ],
    "sections": [
      {
        "title": "1 · 先把一条示范写成时间线",
        "paragraphs": [
          "设单臂有 6 个关节和一个夹爪，以 20 Hz 记录一次抓取。每个时刻先获得 o_t，再发送 a_t，之后环境变成 o_(t+1)。一条示范保存相机图像、关节位置、动作命令、时间戳及 episode_id。这里把 a_t 定义为本步发送的命令，不能直接把下一帧关节读数当成命令。",
          "取 batch=8、预测长度 H=16、动作维数 D=7，目标张量就是 [8,16,7]；其中 Y[b,j] 对应 a_(t+j)。两帧图像历史可写成 [8,2,3,224,224]。若原始数据在命令执行后才打时间戳，先根据采集协议对齐一帧，再切窗口。每个窗口留在同一条示范内；尾部不足 H 步时添加 padding mask。"
        ],
        "formula": "o_t → [a_t, a_(t+1), …, a_(t+H−1)]；x_(t+1) = f(x_t, a_t)"
      },
      {
        "title": "2 · BC 学动作，ACT 学一段动作",
        "paragraphs": [
          "行为克隆把示范当监督标签：给定图像、状态和任务，预测示范者会发出的动作。用 MSE 回归时，模型倾向于输出条件均值。如果绕障碍左走和右走都正确，平均路线可能穿过障碍；这也是学习动作分布的动机。",
          "动作分块让输出从 [B,D] 变成 [B,H,D]，让相邻动作一起建模。ACT 在此基础上使用 Transformer 和条件 VAE：训练时以潜变量表达示范差异，优化动作重建项和 KL 项；推理时采用先验均值。ACT 还可对不同时间预测到同一步的动作做 temporal ensembling，平滑重叠预测。"
        ],
        "formula": "BC：L = mean((â − a)²)；ACT：L = L_reconstruction + β·KL(q(z|o,A) || N(0,I))"
      },
      {
        "title": "3 · 用 36 个窗口训练一个动作块策略",
        "paragraphs": [
          "下面用一维位置代替相机和机械臂状态：目标 x=1，示范动作每次消除 40% 的位置误差。四条示范各有 12 个动作，长度 4 的窗口各能切出 9 个，合计 36 个。线性最小二乘直接求得 MSE 最小解，便于把注意力放在数据和执行循环。",
          "训练环境完整执行命令，测试环境只执行命令位移的 70%。每次重新观察后都预测 4 步，再分别执行 1 步或 4 步。预测长度决定模型看到的动作结构，执行长度决定多久接收一次新反馈；在本例中，更频繁反馈能更快修正执行偏差。"
        ],
        "code": "import numpy as np\n\n# 教学环境：一维位置 x，动作 a 为本步位移，目标为 1。\nH = 4\nX, Y = [], []\nfor start in [-1.0, -0.5, 0.2, 0.5]:\n    x = start\n    states, actions = [], []\n    for _ in range(12):\n        states.append(x)  # 先观察，再发出 a_t\n        a = 0.4 * (1.0 - x)\n        actions.append(a)\n        x += a\n    for t in range(len(actions) - H + 1):\n        X.append([states[t], 1.0])\n        Y.append(actions[t:t + H])\nX, Y = np.array(X), np.array(Y)\n# 线性动作块策略：最小二乘精确求解 BC 的 MSE 目标。\nW = np.linalg.lstsq(X, Y, rcond=None)[0]\nprint('dataset:', X.shape, Y.shape)\nprint('train MSE:', f'{np.mean((X @ W - Y)**2):.2e}')\n\ndef rollout(execute_horizon):\n    x, steps = 0.0, 0\n    while steps < 12:\n        chunk = np.array([x, 1.0]) @ W\n        for a in chunk[:execute_horizon]:\n            x += 0.7 * a  # 执行器只走到命令位移的 70%\n            steps += 1\n            if steps == 12:\n                break\n    return abs(1.0 - x)\n\nfor n in [1, 4]:\n    print(f'execute={n}, final error={rollout(n):.6f}')\n",
        "codeLanguage": "python",
        "expected": "dataset: (36, 2) (36, 4)\ntrain MSE: 2.37e-33\nexecute=1, final error=0.019408\nexecute=4, final error=0.059648"
      },
      {
        "title": "4 · 扩散模型和 Flow Matching 的标签是什么",
        "paragraphs": [
          "Diffusion Policy 对整段动作加噪，让网络结合观测和噪声级别预测噪声，再用采样器迭代得到动作块。动作序列仍是 [B,H,D]；变的是学习目标和生成方式。它用 receding horizon 执行部分动作后重新观测，将生成模型与反馈控制连接起来。",
          "Flow matching 可以取噪声 ε 与真实动作 A 之间的直线路径。在本文的时间约定中，τ=0 是噪声，τ=1 是动作，训练目标速度为 A−ε。推理时从新噪声出发，积分网络预测的速度场。本段代码展示两种目标张量和零输出模型的损失；上一段负责完整训练与闭环实验。"
        ],
        "formula": "扩散：A_k = √ᾱ_k A + √(1−ᾱ_k) ε，L = E[||εθ(A_k,o,k)−ε||²]\n流匹配：A_τ = (1−τ)ε + τA，L = E[||vθ(A_τ,o,τ)−(A−ε)||²]",
        "code": "import numpy as np\nrng = np.random.default_rng(7)\nA = np.array([[[0.4], [0.24], [0.144], [0.0864]]])\nnoise = rng.normal(size=A.shape)\n# 扩散的一个训练噪声级别，alpha_bar 为累计信号系数。\nalpha_bar = 0.6\nnoisy = np.sqrt(alpha_bar)*A + np.sqrt(1-alpha_bar)*noise\n# 零输出模型的噪声预测损失；训练会更新模型以降低此值。\neps_prediction = np.zeros_like(A)\ndiffusion_loss = np.mean((eps_prediction-noise)**2)\n# Flow matching：本例约定 tau=0 是噪声，tau=1 是动作。\ntau = 0.3\nmixed = (1-tau)*noise + tau*A\nvelocity_target = A-noise\nvelocity_prediction = np.zeros_like(A)\nflow_loss = np.mean((velocity_prediction-velocity_target)**2)\nprint('action / noisy / mixed:', A.shape, noisy.shape, mixed.shape)\nprint('diffusion loss:', round(float(diffusion_loss), 6))\nprint('flow loss:', round(float(flow_loss), 6))\n# 插值路径的导数确实是 A-noise。\ndt = 1e-5\nnext_mixed = (1-tau-dt)*noise + (tau+dt)*A\nassert np.allclose((next_mixed-mixed)/dt, velocity_target)\n",
        "codeLanguage": "python",
        "expected": "action / noisy / mixed: (1, 4, 1) (1, 4, 1) (1, 4, 1)\ndiffusion loss: 0.239389\nflow loss: 0.322955"
      },
      {
        "title": "5 · 把这个实验接到真实项目的阅读顺序",
        "paragraphs": [
          "在 ACT 代码里先找 dataset 的动作切片和 padding，再找 policy 的 loss，最后找 rollout 的动作选择。读 Diffusion Policy 时沿同一路径追踪 observation horizon、prediction horizon 与 action horizon。阅读 LeRobot 或 Octo 的数据管线时，逐项核对相机名称、状态维度和动作统计量。",
          "比较模型时固定任务、示范集合和控制频率，分别记录任务成功率、动作抖动、推理时延以及受扰后的恢复情况。按 episode 划分训练集与测试集，可以避免同一条轨迹的相邻窗口落到两边。LIBERO 和 RoboCasa 的整回合评测，正好把离线动作误差接到实际任务表现。"
        ],
        "steps": [
          "画出一条示范中 o_t、a_t、o_(t+1) 的先后顺序。",
          "运行代码，将测试执行系数从 0.7 改为 1，比较两种执行长度。",
          "将 H 改为 2 或 6，观察训练窗口数与反馈频率。",
          "到原项目中对照数据切片、训练损失、动作执行这三个入口。"
        ]
      }
    ],
    "exercise": {
      "question": "20 Hz 控制、预测 16 步、执行前 4 步时，动作块覆盖多少秒？理论上多久需要一次新预测？若模型推理用时 0.3 秒，会出现什么？",
      "answer": "预测覆盖 16/20=0.8 秒，执行段覆盖 4/20=0.2 秒。0.3 秒推理比执行段长 0.1 秒，同步循环会停顿或降低实际控制频率；可以测量端到端延迟后增加执行段，或使用带时间对齐和动作拼接的异步推理。"
    },
    "sources": [
      {
        "title": "ACT：作者项目与实现",
        "url": "https://tonyzhaozh.github.io/aloha/"
      },
      {
        "title": "Diffusion Policy：作者项目与代码",
        "url": "https://diffusion-policy.cs.columbia.edu/"
      },
      {
        "title": "Flow Matching Guide and Code",
        "url": "https://arxiv.org/abs/2412.06264"
      },
      {
        "title": "LeRobot 官方文档",
        "url": "https://huggingface.co/docs/lerobot/index"
      }
    ],
    "resourceIds": [
      "lerobot",
      "aloha-act",
      "diffusion-policy",
      "mit-flow-diffusion",
      "flow-matching-guide",
      "octo",
      "open-x-embodiment",
      "libero",
      "robocasa365",
      "hf-robotics-course"
    ],
    "taskTitle": "同一策略，执行 1 步就重看与连走 4 步，哪个更准？",
    "quickSteps": [
      {
        "title": "定义目标与动作窗口",
        "text": "目标位置为 1，每次预测未来 4 步位移。脚本从 4 条示范中切出 36 个窗口。"
      },
      {
        "title": "改变反馈频率",
        "text": "运行例子。execute=1 表示走一步就重新观察，execute=4 表示连续执行整个动作块。"
      },
      {
        "title": "看终点误差",
        "text": "对照 execute=1 与 execute=4 的 final error；两次测试的目标和总步数相同。"
      },
      {
        "title": "改一个参数",
        "text": "把 x += 0.7 * a 改为 x += 1.0 * a 后再运行。执行器准确时，两种频率的最终误差会相同。"
      }
    ],
    "quickResult": "执行器只走到命令的 70% 时，每步重看一次的误差为 0.019408，连走 4 步再看的误差为 0.059648。差异来自反馈频率。",
    "track": "foundation",
    "knowledge": {
      "id": "action-policy-handbook",
      "category": "embodied",
      "direction": "imitation",
      "title": "模仿学习与动作生成",
      "summary": "行为克隆用示范学习条件策略。直接回归、ACT 与扩散策略分别采用不同的动作表示；理解它们要分清训练目标、生成机制和反馈频率。",
      "essentials": [
        {
          "title": "为什么照着示范学还会选错动作？",
          "text": "行为克隆（BC）用示范中的观测与动作做监督学习。它规定学习目标；单步回归、ACT 和 Diffusion Policy 是实现这个目标的不同策略模型。首先要看清：模型是在输出一个动作数值，还是在表达一整个条件动作分布。",
          "paragraphs": [
            "令观测 o 包含图像、关节状态或历史，示范动作记为 a。直接回归最常见的目标是均方误差。固定某个 o，把模型输出暂时写成一个待求数值 u；对期望平方误差求导，得到 2(u−E[a|o])。导数为零时，最优输出恰好是条件均值。这个结论解释了“动作平均化”的来源：训练目标本身就在奖励平均值。",
            "另一问题发生在时间上：训练输入来自示范者访问的状态分布 d_E，部署输入来自策略自己形成的 d_π。一次偏移会改变下一帧图像，模型可能继续在陌生状态上犯错。增加示范量、覆盖纠偏状态、使用历史信息各有作用；DAgger 则让当前策略执行，再请专家为实际遇到的状态标注动作，直接改变训练状态的覆盖范围。"
          ],
          "equations": [
            {
              "latex": "\\mathcal L_{\\rm BC}(\\theta)=\\mathbb E_{(o,a)\\sim D}\\!\\left[\\|\\pi_\\theta(o)-a\\|_2^2\\right]",
              "plain": "L_BC(θ) = E_(o,a)∼D [ ‖πθ(o) − a‖² ]",
              "terms": [
                {
                  "symbol": "D",
                  "meaning": "示范观测—动作对的集合"
                },
                {
                  "symbol": "πθ(o)",
                  "meaning": "参数为 θ 的策略对观测 o 的动作预测"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_BC(θ) = E_(o,a)∼D [ ‖πθ(o) − a‖² ]\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">B</mi><mi mathvariant=\"normal\">C</mi></mrow></msub><mo stretchy=\"false\">(</mo><mi>θ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mo stretchy=\"false\">(</mo><mi>o</mi><mo>,</mo><mi>a</mi><mo stretchy=\"false\">)</mo><mi>~</mi><mi>D</mi></mrow></msub><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mi>o</mi><mo stretchy=\"false\">)</mo><mo>−</mo><mi>a</mi><msubsup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn><mn>2</mn></msubsup><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
              "mathmlSource": "\\mathcal L_{\\rm BC}(\\theta)=\\mathbb E_{(o,a)\\sim D}\\!\\left[\\|\\pi_\\theta(o)-a\\|_2^2\\right]"
            },
            {
              "latex": "\\frac{\\partial}{\\partial u}\\mathbb E[(u-a)^2\\mid o]=2(u-\\mathbb E[a\\mid o])\\quad\\Rightarrow\\quad u^*=\\mathbb E[a\\mid o]",
              "plain": "∂E[(u−a)²|o]/∂u = 2(u−E[a|o])，所以 u* = E[a|o]",
              "terms": [
                {
                  "symbol": "u",
                  "meaning": "在固定观测下待优化的标量动作输出"
                },
                {
                  "symbol": "E[a|o]",
                  "meaning": "给定观测时示范动作的条件均值；向量动作逐维同理"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"∂E[(u−a)²|o]/∂u = 2(u−E[a|o])，所以 u* = E[a|o]\"><mrow><mfrac><mrow><mo>∂</mo></mrow><mrow><mo>∂</mo><mi>u</mi></mrow></mfrac><mi mathvariant=\"double-struck\">E</mi><mo stretchy=\"false\">[</mo><mo stretchy=\"false\">(</mo><mi>u</mi><mo>−</mo><mi>a</mi><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo>∣</mo><mi>o</mi><mo stretchy=\"false\">]</mo><mo>=</mo><mn>2</mn><mo stretchy=\"false\">(</mo><mi>u</mi><mo>−</mo><mi mathvariant=\"double-struck\">E</mi><mo stretchy=\"false\">[</mo><mi>a</mi><mo>∣</mo><mi>o</mi><mo stretchy=\"false\">]</mo><mo stretchy=\"false\">)</mo><mspace width=\"1em\" /><mo>⇒</mo><mspace width=\"1em\" /><msup><mi>u</mi><mo>*</mo></msup><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mo stretchy=\"false\">[</mo><mi>a</mi><mo>∣</mo><mi>o</mi><mo stretchy=\"false\">]</mo></mrow></math>",
              "mathmlSource": "\\frac{\\partial}{\\partial u}\\mathbb E[(u-a)^2\\mid o]=2(u-\\mathbb E[a\\mid o])\\quad\\Rightarrow\\quad u^*=\\mathbb E[a\\mid o]"
            }
          ],
          "worked": {
            "title": "一个推导，解释多峰为什么重要",
            "text": "某个观测下，示范以各一半概率选择 a=−1 或 a=+1。损失等于 ½(u+1)²+½(u−1)²=u²+1，最优 u=0。如果两种动作分别表示绕障碍物左右走，中间路线恰好可能不可行。随机策略需要学会“选中一个模式”，而不是把两个模式混合成动作均值。"
          },
          "decision": {
            "title": "怎样判断需要哪类模型",
            "text": "动作基本单峰且观测充分时，直接回归容易训练、推理快。明显多峰时，需要离散分布、混合模型或生成策略。部分可观测造成的歧义还需要历史输入；更复杂的动作生成器不会自动补回缺失的状态信息。"
          },
          "plain": [
            "行为克隆把示范中的画面和动作配成训练样本。模型看到画面后预测动作，再根据预测与示范的差距更新参数。这样逐渐学会在类似场景中复现示范者的选择。",
            "用平方误差训练直接回归模型时，多个合理动作可能被平均：向左绕和向右绕的均值落在中间。执行偏差也会改变下一帧画面，因此示范中覆盖纠偏过程有助于后续恢复。"
          ]
        },
        {
          "title": "一次预测多个动作有什么好处？",
          "text": "ACT 一次输出未来 H 步动作 Aₜ=[aₜ,…,aₜ₊H₋₁]，让 Transformer 联合预测整段动作。每步动作有 d 个维度，输出便是 H×d 的矩阵。动作块负责短时间协调，CVAE 潜变量表达示范差异，时间融合负责合并重叠预测。",
          "paragraphs": [
            "训练时，CVAE 编码器读取真实动作块与当前关节状态，产生潜变量分布 qφ(z|Aₜ,qₜ)。解码器接收相机观测、关节状态和采样的 z，重建动作块。原论文正文使用 L1 重建项，另加 KL 散度把潜变量分布约束到标准正态先验附近。L1 衡量预测与示范的逐元素偏差，KL 项使训练得到的潜空间可以在缺少真实未来动作时使用。",
            "推理时真实未来动作不存在，因此移除编码器；原始 ACT 使用先验均值 z=0。假设在 t−2、t−1、t 时刻都预测过物理时刻 t 的动作，时间融合只汇总这三个“针对同一时刻”的估计，不是对相邻时刻动作随意做平均。预测窗口 H 决定看多远，重新运行策略的频率决定反馈有多及时，两者需要分别设置。"
          ],
          "equations": [
            {
              "latex": "\\mathcal L_{\\rm ACT}=\\mathbb E_{z\\sim q_\\phi}\\!\\left[\\|A_t-\\hat A_\\theta(o_t,q_t,z)\\|_1\\right]+\\beta D_{\\rm KL}\\!\\left(q_\\phi(z\\mid A_t,q_t)\\,\\|\\,\\mathcal N(0,I)\\right)",
              "plain": "L_ACT = E_z∼qφ [ ‖Aₜ−Âθ(oₜ,qₜ,z)‖₁ ] + β KL(qφ(z|Aₜ,qₜ) ‖ N(0,I))",
              "terms": [
                {
                  "symbol": "Aₜ / Â",
                  "meaning": "真实动作块 / 解码器预测动作块"
                },
                {
                  "symbol": "oₜ / qₜ",
                  "meaning": "当前图像观测 / 当前关节状态"
                },
                {
                  "symbol": "z / β",
                  "meaning": "潜变量 / KL 项的相对权重"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L_ACT = E_z∼qφ [ ‖Aₜ−Âθ(oₜ,qₜ,z)‖₁ ] + β KL(qφ(z|Aₜ,qₜ) ‖ N(0,I))\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">A</mi><mi mathvariant=\"normal\">C</mi><mi mathvariant=\"normal\">T</mi></mrow></msub><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mi>z</mi><mi>~</mi><msub><mi>q</mi><mi>ϕ</mi></msub></mrow></msub><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>A</mi><mi>t</mi></msub><mo>−</mo><msub><mover accent=\"true\"><mi>A</mi><mo>^</mo></mover><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>o</mi><mi>t</mi></msub><mo>,</mo><msub><mi>q</mi><mi>t</mi></msub><mo>,</mo><mi>z</mi><mo stretchy=\"false\">)</mo><msub><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>1</mn></msub><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow><mo>+</mo><mi>β</mi><msub><mi>D</mi><mrow><mi mathvariant=\"normal\">K</mi><mi mathvariant=\"normal\">L</mi></mrow></msub><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><msub><mi>q</mi><mi>ϕ</mi></msub><mo stretchy=\"false\">(</mo><mi>z</mi><mo>∣</mo><msub><mi>A</mi><mi>t</mi></msub><mo>,</mo><msub><mi>q</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mspace width=\"0.167em\" /><mo fence=\"false\" stretchy=\"false\">‖</mo><mspace width=\"0.167em\" /><mi mathvariant=\"script\">N</mi><mo stretchy=\"false\">(</mo><mn>0</mn><mo>,</mo><mi>I</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow></mrow></math>",
              "mathmlSource": "\\mathcal L_{\\rm ACT}=\\mathbb E_{z\\sim q_\\phi}\\!\\left[\\|A_t-\\hat A_\\theta(o_t,q_t,z)\\|_1\\right]+\\beta D_{\\rm KL}\\!\\left(q_\\phi(z\\mid A_t,q_t)\\,\\|\\,\\mathcal N(0,I)\\right)"
            },
            {
              "latex": "\\bar a_t=\\frac{\\sum_{s\\in\\mathcal S_t}w_s\\hat a_t^{(s)}}{\\sum_{s\\in\\mathcal S_t}w_s}",
              "plain": "āₜ = Σ_(s∈Sₜ) wₛ âₜ⁽ˢ⁾ / Σ_(s∈Sₜ) wₛ",
              "terms": [
                {
                  "symbol": "Sₜ",
                  "meaning": "预测窗口覆盖物理时刻 t 的历史查询时刻集合"
                },
                {
                  "symbol": "âₜ⁽ˢ⁾ / wₛ",
                  "meaning": "在 s 时刻为 t 预测的动作 / 该预测的非负融合权重"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"āₜ = Σ_(s∈Sₜ) wₛ âₜ⁽ˢ⁾ / Σ_(s∈Sₜ) wₛ\"><mrow><msub><mover><mi>a</mi><mo stretchy=\"true\">¯</mo></mover><mi>t</mi></msub><mo>=</mo><mfrac><mrow><msub><mo>∑</mo><mrow><mi>s</mi><mo>∈</mo><msub><mi mathvariant=\"script\">S</mi><mi>t</mi></msub></mrow></msub><msub><mi>w</mi><mi>s</mi></msub><msubsup><mover accent=\"true\"><mi>a</mi><mo>^</mo></mover><mi>t</mi><mrow><mo stretchy=\"false\">(</mo><mi>s</mi><mo stretchy=\"false\">)</mo></mrow></msubsup></mrow><mrow><msub><mo>∑</mo><mrow><mi>s</mi><mo>∈</mo><msub><mi mathvariant=\"script\">S</mi><mi>t</mi></msub></mrow></msub><msub><mi>w</mi><mi>s</mi></msub></mrow></mfrac></mrow></math>",
              "mathmlSource": "\\bar a_t=\\frac{\\sum_{s\\in\\mathcal S_t}w_s\\hat a_t^{(s)}}{\\sum_{s\\in\\mathcal S_t}w_s}"
            }
          ],
          "worked": {
            "title": "把张量与控制时间对应起来",
            "text": "若 H=20、d=7，策略输出 20×7 个数。在 50 Hz 控制下，这段预测覆盖 0.4 秒。如果执行前 5 步就重新观察，反馈间隔为 0.1 秒；若每步重新查询并做时间融合，则每 0.02 秒就能利用一次新观测，前提是计算延迟允许。"
          },
          "decision": {
            "title": "动作块带来的取舍",
            "text": "H 增大能表达更长的协调模式，也使远期动作更依赖对未来状态的猜测。时间融合能平滑输出，但变化太快时也可能滞后。应同时检查轨迹连续性、扰动后的反应时间和策略计算耗时。"
          },
          "plain": [
            "动作块是一小段连续的控制命令。一起预测抬手、靠近和闭合夹爪，能让相邻动作相互配合。ACT 使用序列模型生成动作块，训练时再用一个额外向量表达示范之间的差异。",
            "预测八步，可以先执行三步，再看最新画面重新预测。预测长度决定模型安排多远，执行长度决定反馈间隔。多次预测指向同一时刻时，还可以加权融合，使输出更平滑。"
          ]
        },
        {
          "title": "扩散策略怎样把噪声变成动作？",
          "text": "Diffusion Policy 把未来动作块看成一个条件随机变量。训练时向真实动作块加噪，模型学习在给定观测时识别噪声；部署时从高斯噪声开始，经过多步去噪得到一个连贯动作块。观测作为条件，动作才是被加噪的对象。",
          "paragraphs": [
            "加噪强度由离散扩散步 k 控制。小 k 的输入更接近真实动作，大 k 更接近随机噪声。网络同时读取带噪动作、k 和观测，用均方误差预测加入的噪声。虽然这里也用了均方误差，回归对象已经变成“不同噪声水平下的噪声”，最终动作由整条反向采样过程产生，因此不等同于直接回归动作均值。",
            "部署要区分三个窗口：T_o 是输入多少步历史观测，T_p 是预测多少步动作，T_a 是真正执行多少步后重新观察。固定当前观测完成一次采样，执行前 T_a 步，再用更新后的观测生成下一段。流匹配则定义从噪声到动作的连续路径，学习路径上的速度场；这里的“速度”是生成过程对人工时间 s 的导数，不是机器人的物理关节速度。"
          ],
          "equations": [
            {
              "latex": "A^k=\\sqrt{\\bar\\alpha_k}A^0+\\sqrt{1-\\bar\\alpha_k}\\epsilon,\\qquad \\mathcal L=\\mathbb E\\|\\epsilon-\\epsilon_\\theta(A^k,k,O)\\|_2^2",
              "plain": "Aᵏ=√ᾱₖ A⁰+√(1−ᾱₖ)ε；L=E‖ε−εθ(Aᵏ,k,O)‖²",
              "terms": [
                {
                  "symbol": "A⁰ / Aᵏ",
                  "meaning": "真实动作块 / 第 k 个噪声水平的动作块"
                },
                {
                  "symbol": "ᾱₖ / ε",
                  "meaning": "保留信号的比例参数 / 标准高斯噪声"
                },
                {
                  "symbol": "O / εθ",
                  "meaning": "观测历史 / 噪声预测网络"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Aᵏ=√ᾱₖ A⁰+√(1−ᾱₖ)ε；L=E‖ε−εθ(Aᵏ,k,O)‖²\"><mrow><msup><mi>A</mi><mi>k</mi></msup><mo>=</mo><msqrt><mrow><msub><mover><mi>α</mi><mo stretchy=\"true\">¯</mo></mover><mi>k</mi></msub></mrow></msqrt><msup><mi>A</mi><mn>0</mn></msup><mo>+</mo><msqrt><mrow><mn>1</mn><mo>−</mo><msub><mover><mi>α</mi><mo stretchy=\"true\">¯</mo></mover><mi>k</mi></msub></mrow></msqrt><mi>ϵ</mi><mo>,</mo><mspace width=\"2em\" /><mi mathvariant=\"script\">L</mi><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mo fence=\"false\" stretchy=\"false\">‖</mo><mi>ϵ</mi><mo>−</mo><msub><mi>ϵ</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msup><mi>A</mi><mi>k</mi></msup><mo>,</mo><mi>k</mi><mo>,</mo><mi>O</mi><mo stretchy=\"false\">)</mo><msubsup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn><mn>2</mn></msubsup></mrow></math>",
              "mathmlSource": "A^k=\\sqrt{\\bar\\alpha_k}A^0+\\sqrt{1-\\bar\\alpha_k}\\epsilon,\\qquad \\mathcal L=\\mathbb E\\|\\epsilon-\\epsilon_\\theta(A^k,k,O)\\|_2^2"
            },
            {
              "latex": "A_s=(1-s)\\epsilon+sA^0,\\qquad \\mathcal L_{\\rm FM}=\\mathbb E\\|v_\\theta(A_s,s,O)-(A^0-\\epsilon)\\|_2^2",
              "plain": "Aₛ=(1−s)ε+sA⁰；L_FM=E‖vθ(Aₛ,s,O)−(A⁰−ε)‖²",
              "terms": [
                {
                  "symbol": "s",
                  "meaning": "从 0 到 1 的生成时间；与机器人执行时间不同"
                },
                {
                  "symbol": "vθ",
                  "meaning": "学习的生成速度场；推理时从噪声出发数值积分"
                }
              ],
              "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Aₛ=(1−s)ε+sA⁰；L_FM=E‖vθ(Aₛ,s,O)−(A⁰−ε)‖²\"><mrow><msub><mi>A</mi><mi>s</mi></msub><mo>=</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>s</mi><mo stretchy=\"false\">)</mo><mi>ϵ</mi><mo>+</mo><mi>s</mi><msup><mi>A</mi><mn>0</mn></msup><mo>,</mo><mspace width=\"2em\" /><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">F</mi><mi mathvariant=\"normal\">M</mi></mrow></msub><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mo fence=\"false\" stretchy=\"false\">‖</mo><msub><mi>v</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>A</mi><mi>s</mi></msub><mo>,</mo><mi>s</mi><mo>,</mo><mi>O</mi><mo stretchy=\"false\">)</mo><mo>−</mo><mo stretchy=\"false\">(</mo><msup><mi>A</mi><mn>0</mn></msup><mo>−</mo><mi>ϵ</mi><mo stretchy=\"false\">)</mo><msubsup><mo fence=\"false\" stretchy=\"false\">‖</mo><mn>2</mn><mn>2</mn></msubsup></mrow></math>",
              "mathmlSource": "A_s=(1-s)\\epsilon+sA^0,\\qquad \\mathcal L_{\\rm FM}=\\mathbb E\\|v_\\theta(A_s,s,O)-(A^0-\\epsilon)\\|_2^2"
            }
          ],
          "worked": {
            "title": "怎样看多峰动作是否真的学到了",
            "text": "固定同一段观测，多次用不同随机噪声采样。如果示范存在两条可行路线，应检查生成结果是否分别形成完整路线，以及每段内部是否连续。仅比较平均动作误差，会把“选对一个模式”和“落在两个模式中间”混在一起。"
          },
          "decision": {
            "title": "闭环效果由模型和时序共同决定",
            "text": "迭代采样增加计算延迟；T_a 太长会降低纠偏频率，太短则频繁调用模型。比较策略时，应固定传感器频率、控制频率与可用计算预算，并同时报告任务成功率和受到扰动后的恢复表现。"
          },
          "plain": [
            "扩散策略训练时给示范动作块加入随机噪声，让网络结合画面识别噪声。部署时从随机数出发，反复修正整段动作，逐渐得到与当前场景匹配的一种连贯动作方案。",
            "图像在生成过程中提供条件，动作块是逐步修正的对象。生成后先执行其中一段，再用新画面重算。去噪轮数影响计算时间，实际执行多少步则决定多久能够纠正环境变化。"
          ]
        }
      ],
      "comparison": {
        "headers": [
          "策略模型",
          "训练信号与动作表示",
          "部署时的主要取舍"
        ],
        "rows": [
          [
            "直接回归 BC",
            "观测→动作；MSE 的最优输出是条件均值",
            "单次前向快；多峰动作可能被平均"
          ],
          [
            "ACT",
            "动作块的 L1 重建 + 潜变量 KL；Transformer 解码",
            "一次生成动作块；原版取 z=0，可融合重叠预测"
          ],
          [
            "Diffusion Policy",
            "给动作块加噪，条件网络预测噪声",
            "多步采样表达动作分布；需平衡采样延迟与反馈频率"
          ]
        ]
      },
      "connections": [
        "vla-handbook",
        "robot-reinforcement"
      ],
      "sources": [
        {
          "title": "ACT · 原论文",
          "url": "https://arxiv.org/html/2304.13705v1",
          "focus": "第 IV-A–C 节：动作分块、时间融合、CVAE；正文的 L1 重建项与推理时 z=0。"
        },
        {
          "title": "Diffusion Policy · 原论文",
          "url": "https://diffusion-policy.cs.columbia.edu/diffusion_policy_2023.pdf",
          "focus": "第 III 节：条件去噪目标与 receding horizon；区分观测、预测和执行窗口。"
        },
        {
          "title": "Flow Matching Guide and Code",
          "url": "https://arxiv.org/abs/2412.06264",
          "focus": "Flow matching 目标：概率路径、条件速度场与采样。"
        },
        {
          "title": "DAgger · 分布偏移与数据聚合",
          "url": "https://arxiv.org/abs/1011.0686",
          "focus": "Introduction 与算法部分：在学习策略访问的状态上获取专家标签。"
        },
        {
          "title": "LeRobot · ACT",
          "url": "https://huggingface.co/docs/lerobot/act",
          "focus": "模型原理和配置：动作块、变分编码与时间融合。"
        },
        {
          "title": "DAgger 原论文 · §3、Algorithm 3.1 与 §5.1",
          "url": "https://proceedings.mlr.press/v15/ross11a/ross11a.pdf",
          "focus": "第 4 页数据聚合算法；图 2 赛车对照；§4 无遗憾分析"
        },
        {
          "title": "imitation · DAgger 官方实现文档",
          "url": "https://imitation.readthedocs.io/en/stable/_api/imitation.algorithms.dagger.html",
          "focus": "InteractiveTrajectoryCollector 中专家标签、执行动作与 β 调度的区别"
        },
        {
          "title": "imitation · DAgger 算法说明",
          "url": "https://imitation.readthedocs.io/en/stable/algorithms/dagger.html",
          "focus": "观测—专家动作聚合与行为克隆更新循环"
        },
        {
          "title": "Diffusion Policy · §2–3、图 2–5",
          "url": "https://arxiv.org/html/2303.04137v5",
          "focus": "噪声预测训练、视觉条件、三种时域长度与动作空间消融；v5 为扩展版本"
        },
        {
          "title": "Diffusion Policy 官方代码 · The Interface",
          "url": "https://github.com/real-stanford/diffusion_policy#the-interface",
          "focus": "观测/动作张量形状、时间对齐、Tₒ/Tₐ/Tₚ 与代码参数的映射"
        },
        {
          "title": "Diffusion Policy 官方项目",
          "url": "https://diffusion-policy.cs.columbia.edu/",
          "focus": "Push-T 动作模式与执行视频、实机观测配置"
        },
        {
          "title": "ACT 官方实现 · policy.py",
          "url": "https://github.com/tonyzhaozh/act/blob/main/policy.py",
          "focus": "ACTPolicy 中 L1 重建、填充掩码与 KL 权重"
        },
        {
          "title": "ALOHA 官方项目",
          "url": "https://tonyzhaozh.github.io/aloha/",
          "focus": "双臂采集装置、任务执行视频与 ACT 方法展示"
        },
        {
          "title": "DP3 原论文 · 图 2、§III 与附录 A",
          "url": "https://arxiv.org/html/2403.03954v7",
          "focus": "§III-B 点云预处理；§III-C sample prediction；附录 A 编码器、H=4 与归一化；表 I/II/VII"
        },
        {
          "title": "DP3 官方项目",
          "url": "https://3d-diffusion-policy.github.io/",
          "focus": "单视角点云与实机动作视频、72 个仿真任务的场景覆盖"
        },
        {
          "title": "DP3 官方代码",
          "url": "https://github.com/YanjieZe/3D-Diffusion-Policy",
          "focus": "论文实现、数据准备与预测/执行长度的可配置入口"
        }
      ],
      "examplePurpose": "一维动作块代码用同一个策略比较反馈频率，帮助区分预测长度与执行长度；噪声代码展示两种生成目标。",
      "flow": {
        "title": "Diffusion Policy 部署时的动作生成与反馈",
        "steps": [
          {
            "label": "编码当前观测",
            "input": "最近两帧 RGB：[2,3,224,224]；对应关节状态：[2,7]",
            "operation": "将图像送入视觉编码器提取物体与场景特征，再与关节状态和时间顺序信息组合。得到的条件表示保留当前目标位置与机器人姿态，供整轮动作生成共同使用。",
            "output": "条件向量 c：[F]，传入采样准备和后续去噪"
          },
          {
            "label": "准备采样输入",
            "input": "条件向量 c；新采样的高斯随机数：[8,7]",
            "operation": "独立采样八步、每步七维的随机数，作为待生成动作块的初值。把它与条件向量及当前噪声级别一起送入去噪网络，让每次修正都结合当前场景选择运动方向。",
            "output": "带噪动作块、噪声级别及条件 c，送入迭代采样器"
          },
          {
            "label": "逐轮生成动作",
            "input": "带噪动作块：[8,7]；噪声级别；条件 c",
            "operation": "网络预测当前动作块中的噪声，采样器依照噪声调度计算下一轮动作块。重复这一运算时逐渐降低噪声级别，整个过程中保持本轮观测条件固定，形成连贯动作序列。",
            "output": "归一化动作块：[8,7]，交给物理动作接口"
          },
          {
            "label": "执行并重新观察",
            "input": "动作块：[8,7]；训练时保存的动作尺度与控制约定",
            "operation": "按训练统计量恢复动作的物理尺度，再将前三步依次交给控制器。执行后重新获取图像和关节状态，用最新观测启动下一轮生成，把实际运动造成的变化带回策略。",
            "output": "前三步控制命令；新图像和状态返回第一个节点"
          }
        ],
        "caption": "图中一轮预测八步、每步七维动作，执行前三步后更新观测；采样随机数与观测独立产生，在去噪网络中共同决定动作。"
      },
      "figures": [
        {
          "id": "act",
          "file": "act.png",
          "sourceUrl": "https://arxiv.org/pdf/2304.13705v1",
          "paperTitle": "Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware",
          "authors": "Tony Z. Zhao、Vikash Kumar、Sergey Levine、Chelsea Finn",
          "year": 2023,
          "figure": "Figure 4",
          "page": 4,
          "alt": "ACT 架构原图：左侧把关节状态和示范动作编码为潜变量 z；右侧把多视角图像、关节状态和 z 融合后，一次解码出一段动作。",
          "reading": [
            "先看右侧输入：相机图像经 CNN 变成特征，再和当前关节位置、z 一起进入 Transformer。",
            "沿右侧箭头向上看：解码器的每个位置对应一个未来时刻，一次输出整段动作。",
            "再看左侧训练分支：示范动作被压缩成 z。执行时去掉这个分支，原论文把 z 设为 0。"
          ],
          "guideIds": [
            "action-policy-handbook"
          ],
          "width": 1801,
          "height": 449,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/act.png"
        },
        {
          "id": "diffusion-policy",
          "file": "diffusion-policy.png",
          "sourceUrl": "https://arxiv.org/pdf/2303.04137v5",
          "paperTitle": "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion",
          "authors": "Cheng Chi 等",
          "year": 2023,
          "version": "arXiv v5，2024 年扩展版",
          "figure": "Figure 2",
          "page": 3,
          "alt": "Diffusion Policy 原图：图像观测与机器人位姿作为条件，动作从噪声逐步去噪；中间展示观测、预测和执行窗口，右侧对比 CNN 与 Transformer 去噪器。",
          "reading": [
            "从左上角开始：最近几帧图像和机器人位姿组成观测 O。观测为动作生成提供条件。",
            "看左下角：同一段动作从随机噪声逐步变成连贯轨迹。右侧的 ×K 表示反复调用去噪网络。",
            "看中间时间轴：先预测较长的动作序列，只执行其中一段；拿到新观测后再预测下一段。"
          ],
          "guideIds": [
            "action-policy-handbook"
          ],
          "width": 1801,
          "height": 508,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/diffusion-policy.png"
        },
        {
          "id": "dp3",
          "paperTitle": "3D Diffusion Policy: Generalizable Visuomotor Policy Learning via Simple 3D Representations",
          "authors": "Yanjie Ze、Gu Zhang、Kangning Zhang、Chenyuan Hu、Muhan Wang、Huazhe Xu",
          "year": 2024,
          "figure": "Figure 2",
          "page": 3,
          "alt": "DP3 架构原图：单视角点云经过裁剪、最远点采样和轻量 MLP 编码，得到紧凑三维特征；特征与机器人状态一起作为扩散动作模型的条件。",
          "reading": [
            "先看左下角：深度图还原为点云，再裁剪工作区域、做最远点采样。图上的彩色点用于展示空间位置，模型使用不带颜色的 XYZ 坐标。",
            "沿下方箭头看：每个点经过共享 MLP，再做最大池化和投影，把数量可变的点压成固定长度的三维特征。",
            "看右下角：三维特征和机器人状态为动作去噪提供条件。上方说明训练时用专家示范联合学习，执行时反复观察并生成动作。"
          ],
          "guideIds": [
            "action-policy-handbook"
          ],
          "context": "DP3 早期版本的系统架构原图；下文实现细节与消融按正文注明的 v7 版本讲解。",
          "file": "dp3.png",
          "sourceUrl": "https://arxiv.org/pdf/2403.03954v1",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/dp3.png",
          "width": 1801,
          "height": 664
        }
      ],
      "diagrams": [
        {
          "id": "action-mean-trap",
          "file": "action-mean-trap.svg",
          "guideId": "action-policy-handbook",
          "sectionIndex": 0,
          "title": "两种正确动作，平均后会走向哪里？",
          "caption": "两种绕行方式各占一半时，回归均值落在中间，而中间方向正对障碍。",
          "alt": "左侧两条对称路径绕过圆形障碍，中间虚线撞向障碍；右侧在动作负一与正一处各有概率二分之一。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/action-mean-trap.svg"
        },
        {
          "id": "action-receding-chunk",
          "file": "action-receding-chunk.svg",
          "guideId": "action-policy-handbook",
          "sectionIndex": 1,
          "title": "预测八步，执行三步后重新观察",
          "caption": "两排格子使用同一时间轴，实色部分执行后，下一段动作会结合新观测重新预测。",
          "alt": "横轴为十一个连续控制时刻，两次预测各覆盖八步，深色前三格表示实际执行，浅色表示后续预测。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/action-receding-chunk.svg"
        }
      ],
      "readings": {
        "title": "从纠正数据，到动作块与三维生成",
        "intro": "DAgger 改变训练数据覆盖，ACT 联合安排未来动作，Diffusion Policy 表达多种路线，DP3 把空间几何接到生成条件。",
        "overview": {
          "columns": [
            "论文",
            "要解决的问题",
            "方法变化"
          ],
          "rows": [
            [
              "DAgger · 把纠正数据放回训练集",
              "策略偏离示范后，应该从哪里获得下一步的正确动作？",
              "让策略访问状态，再由专家标注并聚合数据，训练分布随策略一起更新。"
            ],
            [
              "Diffusion Policy · 生成多种连续动作路线",
              "同一场景有多条正确路线，如何生成一段连贯的动作？",
              "把动作序列建模为条件扩散分布，并通过滚动时域控制持续接入新观测。"
            ],
            [
              "ACT · 动作块与时序集成",
              "双臂精细操作怎样兼顾连续动作、示范变化与及时反馈？",
              "用 CVAE Transformer 生成关节动作块，并合并指向同一执行时刻的重叠预测。"
            ],
            [
              "DP3 · 用紧凑点云表达空间",
              "如何让动作策略直接利用物体与机器人的三维关系？",
              "用裁剪、采样后的单视角点云生成紧凑条件，再驱动动作扩散。"
            ]
          ]
        },
        "lessons": [
          {
            "id": "dagger",
            "title": "DAgger：让训练数据覆盖机器人自己会走到的状态",
            "kicker": "2010 · 数据分布 · 交互式模仿学习",
            "summary": "理解模仿学习的第一道难题：机器人一旦偏离示范轨迹，接下来看到的场景也变了。DAgger 把这些新状态连同专家纠正一起加入训练。",
            "sections": [
              {
                "title": "单步预测准确，整段动作为什么还会失败",
                "paragraphs": [
                  "行为克隆把专家记录拆成“观测、正确动作”训练对。机器人执行时，前一步的小误差会改变下一步观测；训练集里熟悉的抓取姿态，可能已经变成夹爪偏在物体一侧。此时最有用的数据，是从偏离位置如何继续完成任务。",
                  "DAgger 把关注点放在状态分布：训练样本应逐渐覆盖当前策略实际访问的状态。这样，模型学习的动作就能接上自己执行后的局面。"
                ]
              },
              {
                "title": "一轮数据怎样收集",
                "paragraphs": [
                  "先用专家示范训练初始策略，再让当前策略运行并记录观测。对每个访问状态，请专家给出此刻应该采取的动作，把这对数据追加到累计数据集，再训练下一轮策略。每轮都保留之前收集的数据。",
                  "论文允许用概率 β 选择专家控制、用 1−β 选择学习策略控制，随后逐渐减少专家执行比例。这里的混合发生在动作选择时，标签仍然取自专家；执行者和标注者承担不同职责。"
                ]
              },
              {
                "title": "监督信号到底是什么",
                "paragraphs": [
                  "存储的数据是当前观测 o 和专家动作 a*。学习策略已经执行过的动作可以用于日志，但监督目标是专家在同一观测下的纠正。离散动作可做分类，连续关节目标或转向角可做回归，损失仍是熟悉的监督学习损失。",
                  "DAgger 规定的是收集、标注和聚合数据的流程。视觉编码器、策略结构和动作维度由具体系统决定；原论文赛车实验采用图像特征加线性回归，展示了这套流程独立于大型网络的作用。"
                ]
              },
              {
                "title": "训练与部署如何分开",
                "paragraphs": [
                  "训练阶段反复经历“运行策略—取得专家标签—聚合—更新”，每轮更新学习策略，专家提供固定的示范标准。部署阶段选取验证表现好的单个策略，每个控制时刻读取观测并输出动作。",
                  "在机器人上落实这套数据流，关键是对齐同一时刻的观测与专家目标，并把纠正数据和原始示范一起采样。否则，标签时间错位会把有效的纠正变成错误的训练目标。"
                ]
              },
              {
                "title": "怎样读它的实验结论",
                "paragraphs": [
                  "图 2 比较赛车每圈掉出赛道的次数。各方法使用相同的基础学习器；继续增加专家驾驶数据的曲线很快停滞，而聚合学习策略访问状态后的曲线持续改善。对照说明了新状态覆盖的价值。",
                  "论文的无遗憾分析进一步把策略自身状态分布上的监督损失与任务代价联系起来。阅读时先抓住这个关系：数据覆盖自己会遇到的局面，单步监督学习才能更直接地改善完整执行。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测输入",
                  "当前策略访问的状态或观测；原论文实验使用游戏图像特征"
                ],
                [
                  "动作标签",
                  "专家在同一状态下给出的动作 a*"
                ],
                [
                  "训练目标",
                  "在累计数据集上最小化监督学习损失"
                ],
                [
                  "收集循环",
                  "策略运行 → 专家标注 → 数据聚合 → 重新训练"
                ],
                [
                  "关键配置",
                  "β 控制采集期间专家执行动作的概率，随迭代降低"
                ],
                [
                  "最终部署",
                  "使用验证表现好的单个策略进行闭环控制"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "策略访问",
                "input": "当前策略与环境",
                "output": "策略实际看到的观测 o"
              },
              {
                "label": "专家标注",
                "input": "同一观测 o",
                "output": "专家纠正动作 a*"
              },
              {
                "label": "聚合训练",
                "input": "新标签与累计示范",
                "output": "更新后的策略"
              },
              {
                "label": "再收集",
                "input": "更新后的策略",
                "output": "下一轮访问状态"
              }
            ],
            "takeaway": "DAgger 改善模仿学习的数据来源：让策略在自己容易到达的状态上，也得到正确的动作监督。",
            "sources": [
              {
                "title": "DAgger 原论文 · §3、Algorithm 3.1 与 §5.1",
                "url": "https://proceedings.mlr.press/v15/ross11a/ross11a.pdf",
                "focus": "第 4 页数据聚合算法；图 2 赛车对照；§4 无遗憾分析"
              },
              {
                "title": "imitation · DAgger 官方实现文档",
                "url": "https://imitation.readthedocs.io/en/stable/_api/imitation.algorithms.dagger.html",
                "focus": "InteractiveTrajectoryCollector 中专家标签、执行动作与 β 调度的区别"
              },
              {
                "title": "imitation · DAgger 算法说明",
                "url": "https://imitation.readthedocs.io/en/stable/algorithms/dagger.html",
                "focus": "观测—专家动作聚合与行为克隆更新循环"
              }
            ]
          },
          {
            "id": "diffusion-policy",
            "title": "Diffusion Policy：从噪声中生成一整段动作",
            "kicker": "2023 · 动作扩散 · 滚动时域执行",
            "summary": "用动作分布表达多种可行路线，再通过“预测一段、执行一部分、重新观察”把生成模型接入机器人控制。",
            "figureId": "diffusion-policy",
            "sections": [
              {
                "title": "为什么要预测一个动作分布",
                "paragraphs": [
                  "同一场景可能有多种正确动作：夹爪可以从物体左侧或右侧绕过去。若逐维平均两条示范，得到的中间路线可能直穿障碍。Diffusion Policy 学习的是给定观测时，哪些动作序列整体上合理。",
                  "输入是一小段相机图像与机器人状态；输出是 Tₚ×Dₐ 的连续动作张量。Dₐ 由任务控制接口决定，例如位置、姿态和夹爪指令。训练与执行保持同一套动作归一化方式。"
                ]
              },
              {
                "title": "一次训练更新在学什么",
                "paragraphs": [
                  "从示范取出干净动作块，随机选扩散时间步并加入对应强度的高斯噪声。去噪网络同时看到带噪动作、时间步和观测特征，预测加入的噪声，用均方误差训练。随机时间步让它学习从不同噪声程度恢复动作。",
                  "推理从高斯噪声开始，多次调用去噪网络，最终得到整段动作。这里有两条时间轴：扩散步描述计算中的去噪过程，动作步描述机器人未来的运动。一次去噪迭代不会让机器人前进一帧。"
                ]
              },
              {
                "title": "视觉怎样影响每次去噪",
                "paragraphs": [
                  "图 2 给出两种网络：卷积版用观测特征生成各层的缩放与偏置，也就是 FiLM 条件调制；Transformer 版通过交叉注意力读取观测。两者都让场景信息参与整段动作生成。",
                  "基础视觉版将 ResNet18 与动作网络端到端训练。一次规划只需提取一次视觉特征，后续去噪重复使用它。这样，增加去噪步数主要增加动作网络计算，视觉编码的成本可以摊开。"
                ]
              },
              {
                "title": "观测、预测和执行长度要分开",
                "paragraphs": [
                  "Tₒ 表示读取多少步历史，Tₚ 表示预测序列长度，Tₐ 表示这次实际执行多少步。系统执行对齐当前时刻的一小段动作后，重新读取观测并生成下一块，这就是滚动时域控制。",
                  "官方实现以观测窗口末端对齐当前动作。执行段拉长能减少重规划次数，让运动更连贯；缩短执行段则更快响应物体移动。选择 Tₐ 时，需要一起看控制周期和模型推理耗时。"
                ]
              },
              {
                "title": "看曲线时先确认控制接口",
                "paragraphs": [
                  "图 3 用 Push-T 展示左右两种接近路线；图 5 改变执行长度和延迟，检查连续性与反馈速度。论文发现 8 步执行长度在多数测试任务中表现较好，这是对应任务设置下的实验结果。",
                  "图 4 还比较位置控制和速度控制。Diffusion Policy 在位置动作上表现突出，因此读方法对照时，应同时记录动作空间、观测类型和执行长度。这三项决定了网络输出怎样成为实际运动。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测输入",
                  "Tₒ 步图像与机器人状态，编码后作为去噪条件"
                ],
                [
                  "动作表示",
                  "Tₚ×Dₐ 连续动作块；具体维度由控制接口决定"
                ],
                [
                  "训练目标",
                  "随机扩散步加噪，最小化预测噪声与真实噪声的均方误差"
                ],
                [
                  "可训练模块",
                  "基础视觉版联合训练 ResNet18 与动作去噪网络"
                ],
                [
                  "执行循环",
                  "去噪生成动作块 → 执行 Tₐ 步 → 新观测重规划"
                ],
                [
                  "关键配置",
                  "Tₒ、Tₚ、Tₐ 分别表示历史、预测、实际执行长度"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "观测编码",
                "input": "Tₒ 步图像与状态",
                "output": "本轮固定的条件特征"
              },
              {
                "label": "迭代去噪",
                "input": "条件特征＋Tₚ×Dₐ 高斯噪声",
                "output": "完整连续动作块"
              },
              {
                "label": "执行前段",
                "input": "对齐当前时刻的 Tₐ 步动作",
                "output": "机器人运动"
              },
              {
                "label": "重新观察",
                "input": "执行后的场景与机器人状态",
                "output": "下一轮规划条件"
              }
            ],
            "takeaway": "Diffusion Policy 把多种可行动作保存在分布里；滚动执行再把这种生成能力转成持续接收反馈的控制策略。",
            "sources": [
              {
                "title": "Diffusion Policy · §2–3、图 2–5",
                "url": "https://arxiv.org/html/2303.04137v5",
                "focus": "噪声预测训练、视觉条件、三种时域长度与动作空间消融；v5 为扩展版本"
              },
              {
                "title": "Diffusion Policy 官方代码 · The Interface",
                "url": "https://github.com/real-stanford/diffusion_policy#the-interface",
                "focus": "观测/动作张量形状、时间对齐、Tₒ/Tₐ/Tₚ 与代码参数的映射"
              },
              {
                "title": "Diffusion Policy 官方项目",
                "url": "https://diffusion-policy.cs.columbia.edu/",
                "focus": "Push-T 动作模式与执行视频、实机观测配置"
              }
            ]
          },
          {
            "id": "act",
            "title": "ACT：把双臂操作学成连贯的动作块",
            "kicker": "2023 · ALOHA · CVAE 与时序集成",
            "summary": "ACT 的关键有三处：预测一段动作，用潜变量吸收示范中的变化，再把指向同一执行时刻的多次预测合并。",
            "figureId": "act",
            "sections": [
              {
                "title": "先分清观测关节与动作关节",
                "paragraphs": [
                  "原 ALOHA 系统输入 4 路 480×640 RGB 图像，以及双臂当前的 14 维关节状态，包含两侧夹爪。动作标签取自操作者推动的主臂，是从臂下一步应该追踪的绝对关节目标。",
                  "记录主臂目标保留了控制指令的含义。目标位置与从臂实际位置之间的差，会经过底层 PID 控制器形成驱动力。一个动作块的形状是 k×14：k 个未来时刻，每个时刻 14 个目标值。"
                ]
              },
              {
                "title": "CVAE 怎样利用整段示范",
                "paragraphs": [
                  "训练时，后验编码器读取当前关节状态和真实未来动作块，产生潜变量 z 的均值、方差并采样。策略再结合 z、相机图像和当前关节，重建整段动作；z 可以承载示范节奏、停顿等变化。",
                  "实际实现使用 L1 动作重建损失加 β 倍 KL 正则：前者使预测贴近示范，后者把潜变量分布拉向标准高斯。视觉特征提取、后验编码和动作预测在任务训练中更新；部署时移除后验编码器，令 z=0。"
                ]
              },
              {
                "title": "架构图中的张量怎样流动",
                "paragraphs": [
                  "每路图像经过 ResNet18，得到 15×20×512 特征，展平为 300 个视觉 token。4 路合并为 1200 个，加上关节状态和 z 的两个 token，形成 1202×512 的序列。",
                  "Transformer 编码器融合这些信息；解码器用 k 个带位置编码的查询读取融合特征，输出 k×512，再映射成 k×14 的动作块。查询的位置对应未来执行时刻，因此模型能联合安排双臂的连续运动；一次解码便同时给出双臂各关节的整段目标。"
                ]
              },
              {
                "title": "预测一段动作，仍然每步接收反馈",
                "paragraphs": [
                  "时序集成会在每个控制时刻重新预测动作块。于是，当前时刻的目标同时出现在新预测和过去预测中。ACT 对这些“同一执行时刻”的候选做指数加权平均，再发给底层控制器。",
                  "例如，现在要执行 t 时刻的动作，就汇总早先各块里指向 t 的那一行。这样既使用新图像反馈，也利用之前的连续运动安排。原系统以 50 Hz 记录和控制；块长 k=100 对应约 2 秒预测跨度。"
                ]
              },
              {
                "title": "消融实验分别回答什么",
                "paragraphs": [
                  "图 7(a) 改变块长，检验联合预测未来动作的作用；图 7(b) 加入时序集成，检验重叠预测能否改善执行；图 7(c) 去掉 CVAE，比较人类示范与脚本示范下的差异。三个设计由三组对照逐一拆开。",
                  "CVAE 对人类数据更有帮助，说明它处理的是示范行为的变化。块长实验也显示收益并非一直随 k 增大：动作连续性和及时利用新观测需要一起考虑。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测输入",
                  "4 路 RGB（480×640）＋从臂 14 维关节状态"
                ],
                [
                  "动作表示",
                  "k×14 的绝对关节目标；监督信号来自主臂位置"
                ],
                [
                  "训练目标",
                  "L1 动作重建＋β·KL；训练时后验编码器提供 z"
                ],
                [
                  "推理输入",
                  "当前图像、关节状态与 z=0；移除后验编码器"
                ],
                [
                  "执行循环",
                  "每步预测新块 → 合并同一时刻的候选 → PID 跟踪"
                ],
                [
                  "关键配置",
                  "原系统 50 Hz；k=100 时预测跨度约 2 秒"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "多视角编码",
                "input": "4 路图像＋14 维关节",
                "output": "视觉 token 与关节 token"
              },
              {
                "label": "动作块解码",
                "input": "融合特征＋潜变量 z",
                "output": "k×14 未来关节目标"
              },
              {
                "label": "时序集成",
                "input": "各块中指向当前时刻的动作",
                "output": "当前 14 维关节目标"
              },
              {
                "label": "关节控制",
                "input": "目标与实际关节位置",
                "output": "机器人运动与下一帧观测"
              }
            ],
            "takeaway": "读 ACT 要同时看动作块、CVAE 和执行时的时序集成：它们分别负责连续性、示范变化和闭环平滑。",
            "sources": [
              {
                "title": "ACT 原论文 · §IV、图 3–4、图 7",
                "url": "https://arxiv.org/html/2304.13705v1",
                "focus": "§IV-C 张量尺寸与 L1 重建；§IV-A 同时刻预测集成；§VI 三组消融"
              },
              {
                "title": "ACT 官方实现 · policy.py",
                "url": "https://github.com/tonyzhaozh/act/blob/main/policy.py",
                "focus": "ACTPolicy 中 L1 重建、填充掩码与 KL 权重"
              },
              {
                "title": "ALOHA 官方项目",
                "url": "https://tonyzhaozh.github.io/aloha/",
                "focus": "双臂采集装置、任务执行视频与 ACT 方法展示"
              }
            ]
          },
          {
            "id": "dp3",
            "title": "DP3：把空间几何压成动作生成条件",
            "kicker": "2024 · 点云表征 · 3D Diffusion Policy",
            "summary": "DP3 保留动作扩散，将感知入口换成稀疏点云。读它时要沿着相机标定、点云裁剪、特征池化和动作时间对齐逐项看。",
            "figureId": "dp3",
            "sections": [
              {
                "title": "深度像素怎样变成机器人能用的几何",
                "paragraphs": [
                  "单视角深度图通过相机内参恢复三维点，再用外参把点放到统一空间坐标中。DP3 用工作空间包围盒裁掉无关区域，再做最远点采样，保留 512 或 1024 个点。输入主要保留 xyz 坐标。",
                  "因此，几何信息进入网络之前已经经过标定和坐标变换。物体、夹爪和动作目标的空间关系越一致，网络越容易利用相对位置；去掉颜色则让表示更集中于形状和布局。复现时先检查裁剪后的点云：目标物体和机器人操作区域都应落在保留范围内。"
                ]
              },
              {
                "title": "N 个点如何压成 64 个数",
                "paragraphs": [
                  "点云输入为 B×N×3。共享 MLP 将每个点依次映射到 64、128、256 维，再对 N 个点做最大池化，得到 B×256；投影层继续压到 B×64。池化使结果不依赖点的排列顺序。",
                  "机器人状态由另一支 MLP 编成 64 维，与点云特征拼成 128 维条件。感知编码器和动作网络一起训练，因此这组紧凑特征直接为动作预测服务。视觉特征描述周围几何，状态特征补充机器人当前构型，两部分共同决定下一段运动。"
                ]
              },
              {
                "title": "实际训练预测干净动作",
                "paragraphs": [
                  "动作生成沿用卷积式 Diffusion Policy。示范动作先被归一化并加入噪声，网络结合点云和机器人状态恢复动作。论文实现选择 sample prediction：监督目标是干净动作样本，损失为预测动作与示范动作的均方误差。",
                  "扩散调度器负责由预测的干净样本计算下一步去噪结果。原设定训练噪声调度包含 100 个时间步，推理使用 10 次 DDIM 去噪；这两个数量对应计算过程，与动作块长度分别设置。"
                ]
              },
              {
                "title": "两步观测怎样对齐三步执行",
                "paragraphs": [
                  "论文附录设定观察 2 步、预测窗口 H=4、执行 3 步。预测窗口与观测窗口起点对齐：当观测为 t−1 和 t，动作窗口对应 t−1、t、t+1、t+2，执行时取后面的 t 到 t+2。",
                  "执行这 3 步后重新获取点云和状态，再生成下一块。动作维度随机器人改变；每维动作与观测按数据范围归一化到 [−1,1]，控制前再恢复为对应物理量。"
                ]
              },
              {
                "title": "哪些对照证明三维表示有用",
                "paragraphs": [
                  "表 I 在 72 个仿真任务上报告 DP3 平均成功率 74.4%，图像版 Diffusion Policy 为 59.8%。表 II 进一步把同一 3D 编码器接到 IBC、BCRNN，让读者分别观察感知表征与动作模型的贡献。",
                  "表 VII 的 6 个消融任务还显示，去掉点云裁剪后平均成功率从 78.3% 降到 45.3%。工作空间处理是这套系统的重要环节：它决定有限的点和特征容量用于哪些几何区域。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测输入",
                  "单视角 xyz 点云＋机器人状态；保留 512 或 1024 点"
                ],
                [
                  "感知张量",
                  "B×N×3 → B×N×256 → 最大池化 → B×64"
                ],
                [
                  "训练目标",
                  "sample prediction：带噪动作 → 干净动作，均方误差监督"
                ],
                [
                  "动作窗口",
                  "附录设定 H=4、观测 2 步，执行与当前时刻对齐的后 3 步"
                ],
                [
                  "执行循环",
                  "点云编码 → 10 次 DDIM 去噪 → 执行 → 新观测"
                ],
                [
                  "关键配置",
                  "工作空间裁剪、最远点采样、逐维 [−1,1] 归一化"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "几何预处理",
                "input": "深度图＋相机内外参",
                "output": "裁剪与采样后的 N×3 点云"
              },
              {
                "label": "条件编码",
                "input": "点云＋机器人状态",
                "output": "每帧 128 维条件特征"
              },
              {
                "label": "动作去噪",
                "input": "历史条件＋随机动作块",
                "output": "4 步对齐的动作窗口"
              },
              {
                "label": "滚动执行",
                "input": "当前及后续 2 步动作",
                "output": "3 步运动后的新观测"
              }
            ],
            "takeaway": "DP3 的收益来自完整的几何数据流：坐标对齐、工作空间裁剪、紧凑点云编码，再接到滚动执行的动作扩散。",
            "sources": [
              {
                "title": "DP3 原论文 · 图 2、§III 与附录 A",
                "url": "https://arxiv.org/html/2403.03954v7",
                "focus": "§III-B 点云预处理；§III-C sample prediction；附录 A 编码器、H=4 与归一化；表 I/II/VII"
              },
              {
                "title": "DP3 官方项目",
                "url": "https://3d-diffusion-policy.github.io/",
                "focus": "单视角点云与实机动作视频、72 个仿真任务的场景覆盖"
              },
              {
                "title": "DP3 官方代码",
                "url": "https://github.com/YanjieZe/3D-Diffusion-Policy",
                "focus": "论文实现、数据准备与预测/执行长度的可配置入口"
              }
            ]
          }
        ]
      }
    }
  },
  {
    "id": "vla-handbook",
    "category": "embodied",
    "title": "拆开 VLA：图像和语言怎样变成机器人动作",
    "subtitle": "沿一次张量流动理解多模态、动作头与任务适配",
    "lead": "“把红杯放进托盘”进入模型后，图像如何编码，动作怎样输出，数字又怎样恢复成米和弧度？沿一份具体的输入输出契约，把 VLA 的每个接口连起来。",
    "level": "进阶",
    "prerequisites": "Transformer、向量与矩阵形状；了解位置、旋转和夹爪控制。",
    "objectives": [
      "追踪视觉与文本 token 到动作张量的路径",
      "手算动作归一化、量化和反归一化",
      "制定新任务的数据适配与闭环评测方式"
    ],
    "sections": [
      {
        "title": "1 · 先写输入输出契约",
        "paragraphs": [
          "设输入包含桌面相机、腕部相机、当前关节状态和指令“把红杯放进托盘”。对于 batch=2、单张 224×224 RGB 图像，可将相机张量组织为 [2,2,3,224,224]；状态 [2,7]；文本 token [2,L]，其中 L 是补齐后的长度。下面的形状是本文算例，具体 checkpoint 的输入契约由其配置决定。",
          "假设输出 8 步、每步 7 维动作，形状是 [2,8,7]。再明确这 7 维是末端平移增量、旋转增量和夹爪开关，平移在哪个坐标系中定义、角度是否用弧度、夹爪 1 表示打开还是闭合。这份契约会一直贯穿采集、训练和部署。"
        ]
      },
      {
        "title": "2 · 图像变成 token，语言提供任务条件",
        "paragraphs": [
          "若视觉编码器以 14×14 patch 切分 224×224 图像，每张产生 16×16=256 个 patch token，两张就是 512 个。视觉投影层把它们映射到语言模型的隐空间维度 d；20 个文本 token 加上视觉 token 后，融合序列可写成 [2,532,d]。若再编码本体状态，还会增加对应的 token 或另走条件分支。",
          "原始 OpenVLA 用 DINOv2 与 SigLIP 提取视觉特征，经 projector 接入 Llama 2，再预测离散动作 token。读架构图时按“谁编码图像、哪里融合语言、哪个模块输出动作”顺着走。相同的 VLA 名称下，单相机、多相机、状态条件和动作头可以不同。"
        ]
      },
      {
        "title": "3 · 动作 token 与连续动作头",
        "paragraphs": [
          "离散动作头先把连续值切成若干区间，将区间编号作为 token，用交叉熵训练；生成后再解码到数值。独立逐维分桶适合直观理解，FAST 等方法进一步利用整段动作的结构来压缩 token。连续动作头则输出实数动作，或输出扩散噪声、flow matching 速度，再采样出动作块。",
          "openpi 中同时提供 flow-based π₀ 与自回归 π₀-FAST，SmolVLA 则展示了紧凑 VLM 与动作专家的组合。评估时应同时看语义条件、动作精度、生成动作块所需次数和推理时延。参数量本身没有描述完这一条链路。"
        ],
        "formula": "离散头：context → token IDs → 区间中心 → 物理动作\n连续头：context + noisy action + τ → velocity/noise → 动作块"
      },
      {
        "title": "4 · 手算一次反归一化，再用代码复核",
        "paragraphs": [
          "假设训练集 dx 的第 1、99 百分位分别是 −0.04 m 和 0.04 m。dx=0.02 m 归一化后是 0.5；模型输出 0.5 时，用同一组统计量反解，才能恢复成 2 cm。如果错用范围 ±0.08 m，同一个输出就会变成 4 cm。这里的统计量直接决定物理动作。",
          "代码前六维采用分位数范围缩放，最后一维夹爪用 mask 保留开关含义。统计量从训练划分计算；实际项目还会在归一化时处理范围外的数值。256 桶部分是一个自定义等宽量化算例，帮助看清量化分辨率。"
        ],
        "formula": "z = 2(a−q01)/(q99−q01)−1；a = (z+1)(q99−q01)/2+q01",
        "code": "import numpy as np\n# 本例动作：[dx,dy,dz,drx,dry,drz,gripper]；米、弧度、开关。\nlow = np.array([-.04, -.04, -.03, -.2, -.2, -.2, 0.])\nhigh = np.array([.04, .04, .03, .2, .2, .2, 1.])\naction = np.array([.02, -.01, 0., .1, 0., -.1, 1.])\nmask = np.array([True]*6 + [False])\nz = np.where(mask, 2*(action-low)/(high-low)-1, action)\nrestored = np.where(mask, (z+1)/2*(high-low)+low, z)\nprint('normalized:', np.round(z, 4).tolist())\nprint('restored:', np.round(restored, 4).tolist())\nassert np.allclose(action, restored)\n# 用 256 个等宽区间示范量化，取区间中点重建。\nbin_id = np.clip(np.floor((z[:6]+1)/2*256), 0, 255).astype(int)\nz_hat = -1 + (bin_id+0.5)*2/256\ncontinuous_hat = (z_hat+1)/2*(high[:6]-low[:6])+low[:6]\nprint('translation max error (m):', f'{np.max(abs(continuous_hat[:3]-action[:3])):.7f}')\n# 归一化统计量属于动作语义的一部分；换错统计量会改变位移。\nwrong_high = high.copy()\nwrong_high[:3] *= 2\nwrong_low = low.copy()\nwrong_low[:3] *= 2\nwrong = (z+1)/2*(wrong_high-wrong_low)+wrong_low\nprint('dx with wrong statistics (m):', round(float(wrong[0]), 4))\n",
        "codeLanguage": "python",
        "expected": "normalized: [0.5, -0.25, 0.0, 0.5, 0.0, -0.5, 1.0]\nrestored: [0.02, -0.01, 0.0, 0.1, 0.0, -0.1, 1.0]\ntranslation max error (m): 0.0001563\ndx with wrong statistics (m): 0.04"
      },
      {
        "title": "5 · 用新任务数据适配模型",
        "paragraphs": [
          "先固定相机和动作定义，收集同一任务在不同物体位置、背景和光照下的完整示范，并保留纠偏过程。将轨迹转换成所选实现支持的数据格式，按 episode 分组，检查动作范围、图像裁剪和指令文本。训练前拿一个 batch，逐个打印输入输出的形状与统计值。",
          "LoRA 将权重更新写成低秩矩阵乘积 ΔW=BA，冻结原权重，只学习小规模增量。它改变需要更新的参数数量，动作坐标、控制频率和数据标签仍由你的数据决定。可以先对少量训练轨迹过拟合，确认模型确实能学到动作，再用保留轨迹判断泛化。"
        ],
        "formula": "W′ = W + BA；A 的形状为 [r,d_in]，B 为 [d_out,r]，r 远小于输入输出维度",
        "steps": [
          "核对 checkpoint 的相机、状态、语言和动作字段。",
          "把训练数据统计量与 checkpoint 一起保存，并记录动作坐标系。",
          "观察预测动作是否随图像和指令变化，定位被忽略的条件。",
          "把同一模型接回固定评测环境，保存整回合结果。"
        ]
      },
      {
        "title": "6 · 把语义、动作与系统延迟分别测出来",
        "paragraphs": [
          "设计成对任务：“拿红杯”和“拿蓝杯”只换语言，检验语义；移动杯子位置只换几何，检验动作；执行中轻移托盘，检验反馈。每组固定初始条件与成功判据，记录成功次数/总次数、完成用时、重试次数和端到端延迟。LIBERO 提供语言任务测试，RoboCasa 提供厨房场景；真机实验再复用相同的记录格式。",
          "例如离线动作误差低但总抓空，应先看相机时间戳、反归一化和坐标系；能抓红杯却忽略“蓝杯”，就对照语言消融和数据中的指令分布。这样能把“模型不好用”拆成可检查的接口和能力。"
        ]
      }
    ],
    "exercise": {
      "question": "模型输出归一化 dx=−0.5，训练数据的 q01=−0.02 m、q99=0.06 m，物理位移是多少？为什么它并非负向位移？",
      "answer": "a=(−0.5+1)/2×0.08−0.02=0 m。归一化的零点对应统计范围中点 0.02 m，归一化值的正负不直接等于物理位移的正负。"
    },
    "sources": [
      {
        "title": "OpenVLA 作者项目",
        "url": "https://openvla.github.io/"
      },
      {
        "title": "OpenVLA 反归一化实现",
        "url": "https://github.com/openvla/openvla/blob/main/prismatic/models/vlas/openvla.py"
      },
      {
        "title": "OpenVLA 微调与评测文档",
        "url": "https://github.com/openvla/openvla"
      },
      {
        "title": "openpi 模型与数据适配",
        "url": "https://github.com/Physical-Intelligence/openpi"
      },
      {
        "title": "SmolVLA 官方文档",
        "url": "https://huggingface.co/docs/lerobot/smolvla"
      }
    ],
    "resourceIds": [
      "openvla",
      "openpi",
      "smolvla",
      "open-x-embodiment",
      "octo",
      "libero",
      "robocasa365",
      "groot17",
      "molmobot",
      "pi07",
      "pi-api-beta",
      "dinov3",
      "clip"
    ],
    "taskTitle": "模型输出 0.5，机器人到底移动几厘米？",
    "quickSteps": [
      {
        "title": "填入动作范围",
        "text": "第一维是 x 方向位移，训练范围设为 [−0.04,0.04] 米；待还原的模型输出为 0.5。"
      },
      {
        "title": "还原动作",
        "text": "运行 python vla-handbook-4.py。先看 normalized，再看 restored，确认 0.02 米能完整往返。"
      },
      {
        "title": "检查尺度",
        "text": "比较正确还原的 dx=0.02 与错用统计量时的 dx=0.04。同一输出因为统计范围不同而翻倍。"
      },
      {
        "title": "自己算一次",
        "text": "把 action 的第一项从 0.02 改成 0.01，先手算归一化结果，再运行核对。"
      }
    ],
    "quickResult": "训练范围是 ±4 cm 时，归一化值 0.5 对应 2 cm。错用 ±8 cm 的范围，同一个输出会变成 4 cm。",
    "track": "foundation",
    "knowledge": {
      "id": "vla-handbook",
      "category": "embodied",
      "direction": "vla",
      "title": "视觉语言动作模型与跨机体学习",
      "summary": "VLA 将视觉感知、语言指令与动作学习连接起来。理解它，需要同时看多模态表示、动作输出和机器人接口。",
      "essentials": [
        {
          "title": "图像和指令怎样共同决定动作？",
          "text": "VLA 学习给定图像与指令时的条件动作分布；部分模型还把机器人本体状态作为输入。",
          "paragraphs": [
            "视觉编码器把图像变成局部特征，投影层将特征转换到多模态骨干能处理的维度；指令提供目标，支持本体状态的模型还会输入机器人姿态。融合表示作为动作预测的条件。训练同一场景下不同指令对应的动作，才能让“拿红杯”与“拿蓝杯”改变动作分布；抓取方向与执行时机则需要由动作数据提供监督。",
            "离散动作头将数值映射成动作 token，再逐个预测其概率。第一个 token 根据观测生成，后续 token 同时依赖观测与此前输出，所以动作各维和各时刻可以建立相关性。训练以示范 token 作为前缀，优化交叉熵；部署以前面实际生成的 token 为前缀，再解码成控制数值。前缀依赖把整段输出连成联合分布。"
          ],
          "equation": {
            "latex": "p_\\theta(z_{1:M}\\mid c)=\\prod_{j=1}^{M}p_\\theta(z_j\\mid z_{<j},c),\\qquad \\mathcal L_{\\rm token}=-\\sum_{j=1}^{M}\\log p_\\theta(z_j^*\\mid z_{<j}^*,c)",
            "plain": "p(z₁…zM | c) = ∏ⱼ p(zⱼ | z<ⱼ, c)；Ltoken = −∑ⱼ log p(zⱼ* | z<ⱼ*, c)",
            "terms": [
              {
                "symbol": "c",
                "meaning": "由图像、语言以及模型支持的本体状态形成的条件表示"
              },
              {
                "symbol": "zⱼ、zⱼ*",
                "meaning": "第 j 个预测动作 token、示范动作 token"
              },
              {
                "symbol": "M",
                "meaning": "一个动作或动作块编码后的 token 数"
              },
              {
                "symbol": "θ",
                "meaning": "模型参数"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"p(z₁…zM | c) = ∏ⱼ p(zⱼ | z&lt;ⱼ, c)；Ltoken = −∑ⱼ log p(zⱼ* | z&lt;ⱼ*, c)\"><mrow><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>z</mi><mrow><mn>1</mn><mi>:</mi><mi>M</mi></mrow></msub><mo>∣</mo><mi>c</mi><mo stretchy=\"false\">)</mo><mo>=</mo><munderover><mo>∏</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>M</mi></mrow></munderover><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>z</mi><mi>j</mi></msub><mo>∣</mo><msub><mi>z</mi><mrow><mo>&lt;</mo><mi>j</mi></mrow></msub><mo>,</mo><mi>c</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">k</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">n</mi></mrow></msub><mo>=</mo><mo>−</mo><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>1</mn></mrow><mrow><mi>M</mi></mrow></munderover><mi>log</mi><msub><mi>p</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msubsup><mi>z</mi><mi>j</mi><mo>*</mo></msubsup><mo>∣</mo><msubsup><mi>z</mi><mrow><mo>&lt;</mo><mi>j</mi></mrow><mo>*</mo></msubsup><mo>,</mo><mi>c</mi><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "p_\\theta(z_{1:M}\\mid c)=\\prod_{j=1}^{M}p_\\theta(z_j\\mid z_{<j},c),\\qquad \\mathcal L_{\\rm token}=-\\sum_{j=1}^{M}\\log p_\\theta(z_j^*\\mid z_{<j}^*,c)"
          },
          "worked": {
            "title": "同样看见两个杯子",
            "text": "将指令从“红杯”换为“蓝杯”时，视觉特征可以相同，条件 c 的语言部分变化，目标动作 token 的概率随之改变。若动作始终相同，应检查训练数据是否真的包含这种指令对比。"
          },
          "plain": [
            "视觉语言动作模型把图像中的位置和物体特征，与指令中的目标联系起来。视觉编码器提取画面信息，融合模块找出与任务有关的部分，再把这些信息交给动作预测模块。",
            "同一画面里有红杯和蓝杯时，换一句指令就应改变目标动作。训练数据通过不同指令对应的示范建立这种联系；输入机器人姿态的模型，还会利用关节状态决定从哪里开始运动。"
          ]
        },
        {
          "title": "动作编号和连续数值有什么区别？",
          "text": "离散化预测动作区间，流匹配学习把噪声逐渐变成连续动作的速度场。",
          "paragraphs": [
            "逐维量化先把动作归一化到固定区间，再划分等宽桶，以桶编号表示数值，解码时取桶中心。因此精度由物理范围与桶数共同决定。动作块若有十六步、每步七维，逐维编码需要一百一十二个 token；利用轨迹结构的压缩编码可以缩短序列。自回归生成的串行长度由编码方式决定。",
            "流匹配保持整段动作的连续张量形式。训练时抽取示范动作块与高斯噪声，在二者之间随机选一个插值时刻，要求网络预测沿路径运动的速度；条件仍是图像和指令。推理时没有示范动作，从新噪声开始，用网络预测速度并做数值积分，最终得到一段连续动作，而非逐维选择桶编号。"
          ],
          "equation": {
            "latex": "X_\\tau=(1-\\tau)\\epsilon+\\tau A,\\qquad \\mathcal L_{\\rm FM}=\\mathbb E\\!\\left[\\left\\|v_\\theta(X_\\tau,c,\\tau)-(A-\\epsilon)\\right\\|_2^2\\right],\\qquad X_{\\tau+\\Delta\\tau}=X_\\tau+\\Delta\\tau\\,v_\\theta(X_\\tau,c,\\tau)",
            "plain": "Xτ = (1−τ)ε + τA；LFM = E[‖vθ(Xτ,c,τ) − (A−ε)‖²]；Xτ+Δτ = Xτ + Δτ·vθ(Xτ,c,τ)",
            "terms": [
              {
                "symbol": "A",
                "meaning": "真实动作块，形状为预测步数 × 动作维数"
              },
              {
                "symbol": "ε",
                "meaning": "与动作块同形状的高斯噪声"
              },
              {
                "symbol": "τ",
                "meaning": "生成时间：本式从 0 的噪声走向 1 的动作"
              },
              {
                "symbol": "vθ、Δτ",
                "meaning": "网络预测速度、数值积分步长"
              },
              {
                "symbol": "c",
                "meaning": "观测和任务条件"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Xτ = (1−τ)ε + τA；LFM = E[‖vθ(Xτ,c,τ) − (A−ε)‖²]；Xτ+Δτ = Xτ + Δτ·vθ(Xτ,c,τ)\"><mrow><msub><mi>X</mi><mi>τ</mi></msub><mo>=</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>τ</mi><mo stretchy=\"false\">)</mo><mi>ϵ</mi><mo>+</mo><mi>τ</mi><mi>A</mi><mo>,</mo><mspace width=\"2em\" /><msub><mi mathvariant=\"script\">L</mi><mrow><mi mathvariant=\"normal\">F</mi><mi mathvariant=\"normal\">M</mi></mrow></msub><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><msubsup><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">‖</mo><msub><mi>v</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>X</mi><mi>τ</mi></msub><mo>,</mo><mi>c</mi><mo>,</mo><mi>τ</mi><mo stretchy=\"false\">)</mo><mo>−</mo><mo stretchy=\"false\">(</mo><mi>A</mi><mo>−</mo><mi>ϵ</mi><mo stretchy=\"false\">)</mo><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">‖</mo></mrow><mn>2</mn><mn>2</mn></msubsup><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow><mo>,</mo><mspace width=\"2em\" /><msub><mi>X</mi><mrow><mi>τ</mi><mo>+</mo><mi>Δ</mi><mi>τ</mi></mrow></msub><mo>=</mo><msub><mi>X</mi><mi>τ</mi></msub><mo>+</mo><mi>Δ</mi><mi>τ</mi><mspace width=\"0.167em\" /><msub><mi>v</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>X</mi><mi>τ</mi></msub><mo>,</mo><mi>c</mi><mo>,</mo><mi>τ</mi><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "X_\\tau=(1-\\tau)\\epsilon+\\tau A,\\qquad \\mathcal L_{\\rm FM}=\\mathbb E\\!\\left[\\left\\|v_\\theta(X_\\tau,c,\\tau)-(A-\\epsilon)\\right\\|_2^2\\right],\\qquad X_{\\tau+\\Delta\\tau}=X_\\tau+\\Delta\\tau\\,v_\\theta(X_\\tau,c,\\tau)"
          },
          "worked": {
            "title": "量化分辨率怎样换算",
            "text": "位移范围为 −4 至 4 cm，分成 256 个等宽桶，桶宽为 8/256=0.03125 cm；取桶中心时，范围内最大量化误差为半桶，即 0.15625 mm。"
          },
          "plain": [
            "动作头是模型输出动作的模块。离散动作头把数值范围切成小区间，用编号表示动作。模型依次预测编号，再解码为数值。区间越细，分辨率越高；编码方式也影响生成长度。",
            "连续动作头保持实数表示。采用流匹配时，网络学习怎样沿一条生成路径，把随机噪声逐渐推向合理动作块。每轮修正都参考图像和指令，最终输出可恢复物理尺度的动作。"
          ]
        },
        {
          "title": "换一台机器人要重新对齐什么？",
          "text": "同一动作数值只有结合单位、坐标系和控制约定，才具有确定的物理含义。",
          "paragraphs": [
            "反归一化把模型输出恢复成训练数据中的物理范围。归一化值零对应范围中点，而不一定对应零位移。还要明确动作是在基座系还是工具系表达：工具向左旋转后，其前向位移在基座系的方向会改变；平移增量可用旋转矩阵转换，完整位姿则涉及变换的乘法顺序。",
            "跨机体学习可共享物体语义、视觉表示和操作规律，但两台机器人的关节数、臂长、控制频率与夹爪接口仍然不同。数据管线需要对齐观测字段、动作表示和尺度，再通过目标机体数据适配。末端动作也需要目标机器人的运动学与控制器解释；共享模型不会自动消除这些物理差异。"
          ],
          "equation": {
            "latex": "a_i=\\frac{z_i+1}{2}(h_i-l_i)+l_i,\\qquad \\Delta p^{B}=R^{B}_{E}\\Delta p^{E}",
            "plain": "aᵢ = (zᵢ+1)(hᵢ−lᵢ)/2 + lᵢ；Δpᴮ = Rᴮ_E Δpᴱ",
            "terms": [
              {
                "symbol": "zᵢ、aᵢ",
                "meaning": "第 i 维归一化输出、恢复后的物理动作"
              },
              {
                "symbol": "lᵢ、hᵢ",
                "meaning": "该动作维的训练统计下界与上界"
              },
              {
                "symbol": "B、E",
                "meaning": "机器人基座坐标系、末端工具坐标系"
              },
              {
                "symbol": "Rᴮ_E",
                "meaning": "把工具系向量旋转到基座系的旋转矩阵"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"aᵢ = (zᵢ+1)(hᵢ−lᵢ)/2 + lᵢ；Δpᴮ = Rᴮ_E Δpᴱ\"><mrow><msub><mi>a</mi><mi>i</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>z</mi><mi>i</mi></msub><mo>+</mo><mn>1</mn></mrow><mrow><mn>2</mn></mrow></mfrac><mo stretchy=\"false\">(</mo><msub><mi>h</mi><mi>i</mi></msub><mo>−</mo><msub><mi>l</mi><mi>i</mi></msub><mo stretchy=\"false\">)</mo><mo>+</mo><msub><mi>l</mi><mi>i</mi></msub><mo>,</mo><mspace width=\"2em\" /><mi>Δ</mi><msup><mi>p</mi><mrow><mi>B</mi></mrow></msup><mo>=</mo><msubsup><mi>R</mi><mrow><mi>E</mi></mrow><mrow><mi>B</mi></mrow></msubsup><mi>Δ</mi><msup><mi>p</mi><mrow><mi>E</mi></mrow></msup></mrow></math>",
            "mathmlSource": "a_i=\\frac{z_i+1}{2}(h_i-l_i)+l_i,\\qquad \\Delta p^{B}=R^{B}_{E}\\Delta p^{E}"
          },
          "worked": {
            "title": "同一个 0.5 为什么会走出不同距离",
            "text": "范围为 ±0.04 m 时，z=0.5 恢复为 0.02 m；错用 ±0.08 m 的统计量则得到 0.04 m。动作接口错误会直接改变运动幅度，即使模型输出完全相同。"
          },
          "plain": [
            "模型输出需要结合动作尺度和坐标系解释。归一化数值零点对应训练范围的中点；工具前方的位移，也要转换到控制器采用的方向。单位与坐标约定共同决定最终运动。",
            "不同机器人可以共享物体知识和操作规律。迁移时把相机字段、关节信息、动作维度及控制频率对齐，再用目标机器人的数据适配模型，使学到的语义对应它实际能够执行的动作。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "感知",
          "text": "图像与本体状态编码"
        },
        {
          "label": "融合",
          "text": "指令与视觉特征建立对应"
        },
        {
          "label": "生成",
          "text": "动作 token 或连续动作块"
        },
        {
          "label": "适配",
          "text": "恢复物理量并交给控制器"
        }
      ],
      "connections": [
        "action-policy-handbook",
        "robot-reinforcement"
      ],
      "sources": [
        {
          "title": "OpenVLA 作者项目",
          "url": "https://openvla.github.io/",
          "focus": "The OpenVLA Model：视觉编码器、projector、语言骨干与动作 token。"
        },
        {
          "title": "Open X-Embodiment",
          "url": "https://robotics-transformer-x.github.io/",
          "focus": "数据与 RT-X 方法：多机体机器人数据及跨机体迁移。"
        },
        {
          "title": "openpi 官方实现",
          "url": "https://github.com/Physical-Intelligence/openpi",
          "focus": "Base Models 与 Fine-Tuning：flow-based 和自回归动作头、数据适配。"
        },
        {
          "title": "RT-X 原论文 · IV–V 节",
          "url": "https://arxiv.org/html/2310.08864v4",
          "focus": "动作规范、混合训练、推理频率与容量对照"
        },
        {
          "title": "官方数据与 RT-1-X 接口",
          "url": "https://github.com/google-deepmind/open_x_embodiment",
          "focus": "RLDS episode、相机输入、动作还原与推理示例"
        },
        {
          "title": "Octo 原论文 · III–IV 节与附录 E",
          "url": "https://arxiv.org/html/2405.12213v2",
          "focus": "分块注意力、readout、数据混合、扩散头和微调对照"
        },
        {
          "title": "Octo 项目页",
          "url": "https://octo-models.github.io/",
          "focus": "25 个数据集、80 万轨迹与多接口适配"
        },
        {
          "title": "Octo 官方实现",
          "url": "https://github.com/octo-models/octo",
          "focus": "观察规格、推理与新接口微调"
        },
        {
          "title": "OpenVLA 原论文",
          "url": "https://arxiv.org/html/2406.09246v3",
          "focus": "§3.1–3.3：视觉编码、256 档动作离散化、动作交叉熵与数据筛选；§5.3：LoRA。"
        },
        {
          "title": "OpenVLA 官方代码",
          "url": "https://github.com/openvla/openvla",
          "focus": "Getting Started 的 predict_action 与 unnorm_key：七维动作预测和数据集尺度恢复。"
        },
        {
          "title": "π0 原论文",
          "url": "https://arxiv.org/html/2410.24164v3",
          "focus": "§IV：PaliGemma、动作专家与条件流匹配；§V：数据和两阶段训练；附录 A-D：动作生成与推理缓存。"
        },
        {
          "title": "Physical Intelligence：π0",
          "url": "https://www.pi.website/blog/pi0",
          "focus": "模型架构、连续控制，以及预训练后继续针对具体任务训练的说明。"
        },
        {
          "title": "GR00T N1 原论文 · 2–4 节",
          "url": "https://arxiv.org/html/2503.14734v1",
          "focus": "N1 架构、冻结范围、动作块、数据标签及对照实验"
        },
        {
          "title": "N1 官方模型卡",
          "url": "https://huggingface.co/nvidia/GR00T-N1-2B",
          "focus": "原始 N1 模型与输入输出接口"
        },
        {
          "title": "N1 代码版本记录",
          "url": "https://github.com/NVIDIA/Isaac-GR00T/releases/tag/n1-release",
          "focus": "与 2025 年 N1 论文对应的版本入口"
        },
        {
          "title": "π0.5 原论文",
          "url": "https://arxiv.org/html/2504.16054v1",
          "focus": "§IV-A：同一模型的高低层分解；§IV-B：FAST 与流匹配混合目标；§IV-C/D：预训练与后训练数据。"
        },
        {
          "title": "Physical Intelligence：π0.5",
          "url": "https://www.pi.website/blog/pi05",
          "focus": "Training and inference：先生成高层文本、再生成 50 步连续动作块；共训练数据的用途。"
        },
        {
          "title": "π0.7 原论文 · III–VII、IX 节",
          "url": "https://arxiv.org/html/2604.15483v1",
          "focus": "知识隔离训练、元数据来源、动作配置与消融"
        },
        {
          "title": "Physical Intelligence · π0.7",
          "url": "https://www.pi.website/blog/pi07",
          "focus": "2026 年 4 月 16 日发布；训练条件与执行时提示的对应关系"
        }
      ],
      "examplePurpose": "动作归一化代码说明同一个模型输出如何恢复为米和弧度，以及统计量为何属于动作接口。",
      "flow": {
        "title": "采用流匹配动作头的 VLA 推理数据流",
        "steps": [
          {
            "label": "编码输入信息",
            "input": "双相机 RGB：[2,3,224,224]；指令编号：[L]；状态：[7]",
            "operation": "视觉编码器把两幅图像转换成局部特征，文本嵌入把指令编号转换为向量，状态编码器处理关节信息。投影层再对齐这些特征的维度，让它们能够进入共同的融合计算。",
            "output": "视觉特征：[Nv,d]；文本特征：[L,d]；状态特征：[1,d]"
          },
          {
            "label": "融合任务条件",
            "input": "视觉、文本与状态特征；标明位置和来源的信息",
            "operation": "通过注意力计算，让指令中的目标词与图像里的相关区域交换信息，并结合机器人当前姿态。各位置得到包含任务上下文的新表示，为动作头提供目标、场景与起始状态。",
            "output": "融合条件表示 c：[Nv+L+1,d]，传入动作头"
          },
          {
            "label": "生成连续动作",
            "input": "融合条件 c；高斯噪声动作块：[16,7]；生成时间",
            "operation": "动作网络读取当前带噪动作和融合条件，预测朝合理动作移动的生成速度。采样器用小步积分更新整个动作块，多次重复后得到未来十六步的连续动作数值。",
            "output": "归一化动作块：[16,7]，交给控制接口"
          },
          {
            "label": "接入物理控制",
            "input": "动作块：[16,7]；尺度统计、坐标变换和控制器接口",
            "operation": "恢复米、弧度或关节位置等物理单位，按控制约定转换方向，并取前若干步发送给机器人。后续相机和状态读数再进入输入编码，使下一轮动作依据实际执行结果生成。",
            "output": "可执行控制命令；新观测返回输入编码"
          }
        ],
        "caption": "此图采用共同特征维度 d 与流匹配动作头，Nv、L 分别是视觉和文本特征数量；机器人动作通过尺度和坐标接口接入控制器。"
      },
      "figures": [
        {
          "id": "openvla",
          "file": "openvla.png",
          "sourceUrl": "https://arxiv.org/pdf/2406.09246v3",
          "paperTitle": "OpenVLA: An Open-Source Vision-Language-Action Model",
          "authors": "Moo Jin Kim、Karl Pertsch、Siddharth Karamcheti 等",
          "year": 2024,
          "figure": "Figure 2",
          "page": 4,
          "alt": "OpenVLA 架构原图：DINOv2 与 SigLIP 提取图像特征，经投影后与指令 token 一同进入 Llama 2，输出的动作 token 解码成七维控制量。",
          "reading": [
            "看左侧图像分支：DINOv2 与 SigLIP 提取特征，MLP Projector 将特征映射到语言模型的输入维度。",
            "看中间文字分支：指令被切成 token，与视觉特征一起送入 Llama 2，让动作与画面、任务对应起来。",
            "沿顶部向右：模型输出动作 token，解码后得到位置变化、姿态变化和夹爪控制量，交给机器人执行。"
          ],
          "guideIds": [
            "vla-handbook"
          ],
          "width": 1801,
          "height": 682,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/openvla.png"
        },
        {
          "id": "octo",
          "paperTitle": "Octo: An Open-Source Generalist Robot Policy",
          "authors": "Octo Model Team、Dibya Ghosh 等",
          "year": 2024,
          "figure": "Figure 2",
          "page": 3,
          "alt": "Octo 架构原图：任务 token、观测 token 和读出 token 进入 Transformer；读出特征交给动作头，微调时可加入新观测接口和动作空间。",
          "reading": [
            "先看左侧：语言指令经语言编码器变成绿色任务 token；相机图像经 CNN 变成蓝色观测 token。",
            "再看右上角：Transformer 沿时间处理任务与观测，紫色 readout token 汇总可用于控制的信息，随后交给动作头生成动作。",
            "最后看下半图：新传感器通过新的观测编码器接入，新动作空间通过新的动作头接入。分块注意力结构让这些接口能够在微调阶段增添。"
          ],
          "guideIds": [
            "vla-handbook"
          ],
          "context": "Figure 2 把预训练和微调并排放在同一结构里，重点是哪些接口可以替换，以及共享骨干保留什么。",
          "file": "octo.png",
          "sourceUrl": "https://arxiv.org/pdf/2405.12213v2",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/octo.png",
          "width": 1801,
          "height": 880
        },
        {
          "id": "rtx",
          "paperTitle": "Open X-Embodiment: Robotic Learning Datasets and RT-X Models",
          "authors": "Open X-Embodiment Collaboration",
          "year": 2023,
          "figure": "Figure 3",
          "page": 4,
          "alt": "RT-X 原图：RT-1-X 用语言条件视觉编码器和 Transformer 预测离散动作，RT-2-X 把视觉语言模型输出解码成动作；右侧展示不同机器人的控制频率与动作含义。",
          "reading": [
            "沿上方路线看 RT-1-X：图像与指令进入 FiLM 条件视觉编码器，再由 Transformer 输出离散动作 token。",
            "沿下方路线看 RT-2-X：图像经过 ViT，视觉和语言由大模型联合处理，输出 token 经反解码得到动作。",
            "重点看右侧：不同机器人使用不同控制频率，动作可能是速度，也可能是位置增量。共同训练还需要按数据集恢复各自的动作尺度和语义。"
          ],
          "guideIds": [
            "vla-handbook"
          ],
          "context": "Figure 3 同时展示两种骨干与异构动作接口，适合用来理解跨机器人数据为什么必须附带控制定义。",
          "file": "rtx.png",
          "sourceUrl": "https://arxiv.org/pdf/2310.08864v1",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/rtx.png",
          "width": 1801,
          "height": 447
        },
        {
          "id": "grootn1",
          "paperTitle": "GR00T N1: An Open Foundation Model for Generalist Humanoid Robots",
          "authors": "NVIDIA、Johan Bjorck 等",
          "year": 2025,
          "figure": "Figure 3",
          "page": 4,
          "alt": "GR00T N1 架构原图：Eagle-2 提供视觉语言特征，机器人状态和带噪动作经本体编码器进入 DiT，通过交叉注意力条件化并生成连续动作块。",
          "reading": [
            "先看左上角：图像与语言进入 Eagle-2，输出视觉语言特征。原文 §2.3 的训练设定是语言部分冻结，视觉编码器与动作模块更新。",
            "再看左下角：机器人状态和带噪动作分别经过编码器，进入由交叉注意力、自注意力组成的 DiT；交叉注意力读取上方的视觉语言特征。",
            "最后沿底部虚线看：动作生成重复 K 次更新，输出连续动作块。绿色模块与机器人本体对应，用来处理不同状态维度和动作维度。"
          ],
          "guideIds": [
            "vla-handbook"
          ],
          "context": "Figure 3 的关键是两路信息如何在 DiT 汇合：语义特征提供任务条件，状态与动作 token 承担连续控制。",
          "file": "grootn1.png",
          "sourceUrl": "https://arxiv.org/pdf/2503.14734v1",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/grootn1.png",
          "width": 1801,
          "height": 943
        },
        {
          "id": "pi0",
          "paperTitle": "π0: A Vision-Language-Action Flow Model for General Robot Control",
          "authors": "Physical Intelligence、Kevin Black 等",
          "year": 2024,
          "figure": "Figure 3",
          "page": 4,
          "alt": "π0 架构原图：多视角图像和指令进入预训练视觉语言模型，机器人状态与噪声动作进入动作专家，使用流匹配生成适用于多种机器人本体的连续动作块。",
          "reading": [
            "从中间下方看输入：多路相机图像经过视觉编码器，语言指令与图像表示一起进入预训练视觉语言骨干。",
            "沿右侧动作分支看：当前机器人状态 q 和随机噪声进入 300M 参数的动作专家，动作块经过流匹配生成过程逐步变成可执行轨迹。",
            "最后看两侧：左边是训练数据混合，右边是不同机器人本体。共享语义骨干和动作专家需要配合各本体的状态、动作表示。"
          ],
          "guideIds": [
            "vla-handbook"
          ],
          "context": "Figure 3 将数据来源、VLM 骨干、动作专家和多种机器人本体放在同一条数据流中。",
          "file": "pi0.png",
          "sourceUrl": "https://arxiv.org/pdf/2410.24164v3",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/pi0.png",
          "width": 1801,
          "height": 518
        }
      ],
      "diagrams": [
        {
          "id": "vla-language-binding",
          "file": "vla-language-binding.svg",
          "guideId": "vla-handbook",
          "sectionIndex": 0,
          "title": "画面相同，指令改变抓取目标",
          "caption": "比较两幅相同画面：指令从红杯变为蓝杯后，目标高亮与抓取路径跟着改变。",
          "alt": "两个桌面中物体位置相同；左图红杯被圈出，右图蓝杯被圈出，分别连向同一个位置的托盘。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/vla-language-binding.svg"
        },
        {
          "id": "vla-action-representations",
          "file": "vla-action-representations.svg",
          "guideId": "vla-handbook",
          "sectionIndex": 1,
          "title": "动作数值可以选区间，也可以连续生成",
          "caption": "上图把 2.2 cm 映射到第六号桶并还原为 2.5 cm，下图展示连续值在生成过程中逐步改变。",
          "alt": "八个量化区间覆盖负四至四厘米，第六号桶高亮；另一曲线在生成时间零到一之间从负二移动到二点二厘米。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/vla-action-representations.svg"
        }
      ],
      "readings": {
        "title": "从共享机器人数据，到通用动作模型",
        "intro": "先读 RT-X 的数据接口，再比较 Octo、OpenVLA、π0 与 GR00T 的动作生成，继续看 π0.5、π0.7 如何组织任务和多样经验。",
        "overview": {
          "columns": [
            "论文",
            "要解决的问题",
            "方法变化"
          ],
          "rows": [
            [
              "OpenVLA",
              "视觉语言骨干怎样把机器人动作写成可预测的 token？",
              "双视觉编码器连接语言模型，用离散动作监督进行跨本体训练。"
            ],
            [
              "π0",
              "语言模型特征怎样驱动高频连续机器人动作？",
              "预训练视觉语言骨干连接流匹配动作专家，共同生成动作块。"
            ],
            [
              "π0.5",
              "把语义任务选择和连续动作放在一起，怎样支持新环境？",
              "混合跨机器人与非机器人数据，先预测语义子任务，再生成连续控制。"
            ],
            [
              "Open X-Embodiment / RT-X",
              "不同机器人能否共享训练经验？",
              "统一轨迹格式与动作接口，比较单域训练和跨机器人混合训练。"
            ],
            [
              "Octo",
              "传感器和动作空间改变后，怎样继续使用预训练策略？",
              "模块化 token 接口、readout 和扩散动作头，让新输入与输出可以接入共享策略。"
            ],
            [
              "GR00T N1",
              "如何结合 VLM、不同身体结构与多来源动作数据？",
              "VLM 特征连接流匹配 DiT，本体编码器处理状态与动作维度，视频通过潜在动作和逆动力学提供监督。"
            ],
            [
              "π0.7",
              "不同质量的经验怎样进入通用策略，并在执行时选择期望行为？",
              "加入质量与速度元数据、视觉历史和生成子目标，在同一条件策略里组织多样经验。"
            ]
          ]
        },
        "lessons": [
          {
            "id": "rtx",
            "title": "RT-X：不同机器人的数据怎样放进同一个策略",
            "kicker": "2023 · 跨本体数据与离散动作",
            "summary": "先统一轨迹的接口，再研究跨机器人经验能否迁移。RT-X 把数据混合、动作含义和模型容量放到了同一个问题里。",
            "figureId": "rtx",
            "sections": [
              {
                "title": "数据集与模型，各自解决什么",
                "paragraphs": [
                  "Open X-Embodiment 把不同实验室的轨迹组织成统一的 RLDS episode：每条轨迹按时间保存观察、动作和相关字段。论文的数据集合覆盖 22 种机器人、超过 100 万条轨迹；RT-X 实验使用其中 9 种机械臂的数据混合。前者提供共同的数据入口，后者检验一个策略能否从多种机器人身上学习。",
                  "阅读时先画出一条轨迹的时间轴：图像告诉模型当前场景，语言指定任务，动作记录此刻发给控制器的命令。跨本体训练正是把这些结构相似、物理含义有差别的记录共同用于优化。"
                ]
              },
              {
                "title": "七维动作怎样共享",
                "paragraphs": [
                  "每个数据集选一个相机视角，动作整理成末端平移、旋转与夹爪共 7 个分量，并保留各数据集的控制约定。动作先按本数据集归一化，再离散成 256 档；模型还预测终止信号。执行时必须按目标机器人的统计量还原数值，并送入对应控制接口。",
                  "这里最值得理解的是“接口”和“语义”的区别：相同长度的向量可以共享网络，坐标系、绝对量或增量、控制周期仍由数据与机器人共同决定。把归一化后的数直接作为米或弧度发送，会改变动作真正的尺度。"
                ]
              },
              {
                "title": "RT-1-X 与 RT-2-X 怎样学",
                "paragraphs": [
                  "RT-1-X 用语言调制视觉特征，再由 Transformer 预测动作类别；RT-2-X 把离散动作写成文本 token，沿用视觉语言模型的输出机制。两条路线都以动作 token 的交叉熵学习示范。RT-1-X 使用机器人混合数据，RT-2-X 把机器人数据与原有视觉语言数据按约 1∶1 共同微调，使动作预测与图文能力共享参数。"
                ]
              },
              {
                "title": "预测结果怎样进入控制循环",
                "paragraphs": [
                  "发布的 RT-1-X 示例接收工作区 RGB 图像与任务字符串，输出下一步末端命令。论文按机器人需求以 3–10 Hz 调用策略：读取最新图像，预测并还原动作，执行，再读取新图像。RT-1 在本地运行，RT-2 通过网络调用服务。相机时间戳、动作统计量和调用周期共同决定这条闭环是否与训练数据一致。"
                ]
              },
              {
                "title": "消融实验告诉我们什么",
                "paragraphs": [
                  "读数据迁移实验时，先比较结构相同的 RT-1 与 RT-1-X：改变的是单数据集训练和跨机器人混合训练，因而能观察数据迁移的作用。再读表 I：较小模型在大数据域出现拟合不足，扩大模型容量成为另一项变量。这两组实验分别追问“额外经验有没有用”和“网络能否装下这些经验”，也是理解后续 Octo、OpenVLA 数据配方的起点。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测",
                  "语言任务 + 一个相机视角的图像历史"
                ],
                [
                  "动作",
                  "7 维末端控制量 + 终止信号；每维 256 档"
                ],
                [
                  "数据",
                  "集合覆盖 22 种机器人；RT-X 训练混合使用 9 种机械臂"
                ],
                [
                  "训练",
                  "动作 token 交叉熵；RT-2-X 共同微调机器人与图文数据"
                ],
                [
                  "执行",
                  "按目标数据集还原动作；策略调用频率 3–10 Hz"
                ],
                [
                  "对照",
                  "相同 RT-1 结构比较单域与混合数据，再比较容量变化"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "整理轨迹",
                "input": "各机器人图像、语言、动作",
                "output": "RLDS episode 与归一化统计"
              },
              {
                "label": "预测动作",
                "input": "图像历史 + 任务",
                "output": "离散动作 token"
              },
              {
                "label": "映射控制",
                "input": "token + 目标机器人统计量",
                "output": "末端命令与夹爪命令"
              },
              {
                "label": "获取反馈",
                "input": "执行后的场景",
                "output": "下一次相机观察"
              }
            ],
            "takeaway": "RT-X 的主线是跨机器人数据如何共享：统一记录形式、保留控制语义，再用受控对照检验迁移。",
            "sources": [
              {
                "title": "RT-X 原论文 · IV–V 节",
                "url": "https://arxiv.org/html/2310.08864v4",
                "focus": "动作规范、混合训练、推理频率与容量对照"
              },
              {
                "title": "Open X-Embodiment 项目页",
                "url": "https://robotics-transformer-x.github.io/",
                "focus": "数据组成、跨机器人任务与结果图"
              },
              {
                "title": "官方数据与 RT-1-X 接口",
                "url": "https://github.com/google-deepmind/open_x_embodiment",
                "focus": "RLDS episode、相机输入、动作还原与推理示例"
              }
            ]
          },
          {
            "id": "octo",
            "title": "Octo：传感器和动作空间变了，预训练策略怎样接着用",
            "kicker": "2024 · 模块化策略与扩散动作头",
            "summary": "Octo 把观测编码、共享 Transformer 和动作输出拆开，使新相机、新传感器、新动作维度都能通过小型接口接入。",
            "figureId": "octo",
            "sections": [
              {
                "title": "把相机、语言和目标组织成 token",
                "paragraphs": [
                  "语言由冻结的 T5-base 编码；图像经过浅层卷积，再拆成 patch token。任务、不同相机和时间步各自形成 token 块，并带有位置标记。缺失的相机或语言通过 mask 从注意力里排除。论文使用两帧观察历史，让策略同时看到当前状态和最近的变化。",
                  "关键是先明确每一块的来源。新加力传感器时，可以把测量值编码成新 token；更换动作维度时，可以增加新的输出头。已有 Transformer 参数仍可作为初始化继续训练。"
                ]
              },
              {
                "title": "readout token 为什么单独放",
                "paragraphs": [
                  "架构中的 readout token 负责汇总任务和已发生的观察。它能读取前面的 token，观察 token 则不读取它，因此输出接口不会反过来改写输入的信息流。动作头读取这个紧凑表示，生成连续动作块。理解这张注意力图后，就能看懂模型为什么能接入不同输入与输出：共享部分负责融合信息，接口负责表达具体传感器和控制量。"
                ]
              },
              {
                "title": "80 万条轨迹怎样混合",
                "paragraphs": [
                  "Octo 从 Open X-Embodiment 筛选 25 个数据集、约 80 万条轨迹，统一末端增量和夹爪约定。混合权重同时考虑数据量与多样性，降低大量重复轨迹对批次的占用。没有语言标签的轨迹，可把同一轨迹的未来图像设为目标；训练中还随机保留语言或目标图像，让两种任务描述方式都能使用同一策略。"
                ]
              },
              {
                "title": "扩散动作头怎样训练和执行",
                "paragraphs": [
                  "训练时向示范动作块加入噪声，动作头在观测条件下学习去噪。推理时共享 Transformer 只计算一次，随后在较小的动作头内多次去噪得到连续动作块，再通过控制器执行。这样把视觉理解的计算与动作生成的迭代分开，也能表达同一场景下的多种合理动作。双臂拔笔帽实验采用预测 64 步、执行 12 步后重规划的设置：较长预测维持连贯性，较短执行间隔让新观察及时参与控制。"
                ]
              },
              {
                "title": "哪些设计通过了对照",
                "paragraphs": [
                  "论文比较了扩散、均方误差回归和离散动作头；扩散头在其零样本与微调评估中更有效。新域实验用约 100 条示范微调策略，涵盖力传感器输入和关节控制等接口变化。策略部分采用整体微调，优于冻结部分策略参数的方案；T5 语言编码器保持冻结。读这组结果时，将“预训练参数继续使用”和“参数保持不更新”分开，就能正确理解模块化迁移。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测",
                  "多相机图像、两帧历史；任务用语言或目标图像表达"
                ],
                [
                  "任务编码",
                  "冻结 T5-base；视觉用卷积 + patch token"
                ],
                [
                  "共享骨干",
                  "分块因果注意力；readout token 汇总信息"
                ],
                [
                  "训练",
                  "约 80 万轨迹、25 个数据集；条件扩散去噪损失"
                ],
                [
                  "执行",
                  "骨干一次前向；小动作头迭代去噪连续动作块"
                ],
                [
                  "迁移",
                  "新增输入编码器或输出头；约 100 条目标域示范微调策略"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "编码各模态",
                "input": "图像历史 + 语言或目标图",
                "output": "任务块、观察块与缺失 mask"
              },
              {
                "label": "融合信息",
                "input": "有时间顺序的 token 块",
                "output": "readout 表示"
              },
              {
                "label": "生成动作块",
                "input": "readout + 高斯噪声",
                "output": "连续动作序列"
              },
              {
                "label": "映射与执行",
                "input": "动作序列 + 本体控制接口",
                "output": "控制命令与下一轮观察"
              }
            ],
            "takeaway": "Octo 的通用性来自可替换的输入输出接口、跨机器人预训练，以及能表达多种动作的扩散头。",
            "sources": [
              {
                "title": "Octo 原论文 · III–IV 节与附录 E",
                "url": "https://arxiv.org/html/2405.12213v2",
                "focus": "分块注意力、readout、数据混合、扩散头和微调对照"
              },
              {
                "title": "Octo 项目页",
                "url": "https://octo-models.github.io/",
                "focus": "25 个数据集、80 万轨迹与多接口适配"
              },
              {
                "title": "Octo 官方实现",
                "url": "https://github.com/octo-models/octo",
                "focus": "观察规格、推理与新接口微调"
              }
            ]
          },
          {
            "id": "openvla",
            "title": "OpenVLA：让语言模型输出机器人动作",
            "kicker": "2024 · arXiv:2406.09246",
            "summary": "把连续控制量编码成离散 token，让已有视觉语言模型通过动作预测学会控制。",
            "figureId": "openvla",
            "sections": [
              {
                "title": "图像和指令在哪里汇合",
                "paragraphs": [
                  "输入是一张第三人称相机图像和一条任务指令。图像同时经过 SigLIP 与 DINOv2，两个编码器的特征沿通道拼接，再由投影层变成 Llama 2 能接收的向量。图像向量和指令 token 一起进入语言模型，使物体语义、空间线索与动作选择建立联系。"
                ]
              },
              {
                "title": "连续动作怎样变成训练标签",
                "paragraphs": [
                  "模型沿用语言模型的词表输出头，把每个动作维度划成 256 个区间，用区间编号对应的 token 表示控制值。训练时只在动作 token 上计算交叉熵：看到当前图像和指令，就提高示范动作序列的概率。分箱边界取数据的第 1 与第 99 百分位，让主要动作范围获得更细的分辨率。"
                ]
              },
              {
                "title": "相对 RT-2，论文推进了什么",
                "paragraphs": [
                  "动作 token 的路线继承自 RT-2；OpenVLA 把重点推进到开放权重、数据配方和新机器人适配。它从 Open X-Embodiment 筛出约 97 万条轨迹，统一为单臂末端控制，并研究全量微调与 LoRA。LoRA 在选定权重上学习低秩增量，使已有视觉语言表示能用目标机器人的示范继续适配。"
                ]
              },
              {
                "title": "预测结果怎样进入控制器",
                "paragraphs": [
                  "一次预测产生七维单步动作：末端三维平移、三维旋转增量与夹爪控制。运行时把 token 解码到区间代表值，再按所选训练数据集的统计量恢复尺度，交给对应的末端控制接口。执行后采集新图像并再次预测，形成观测反馈。下一次动作由更新后的场景重新决定，抓取造成的位移因此进入后续预测；动作坐标系、夹爪约定和控制周期由接入的机器人配置对齐。"
                ]
              }
            ],
            "takeaway": "读懂 OpenVLA，关键是分清三个空间：视觉特征空间、语言 token 空间、机器人控制空间。动作 token 连接后两者，数据集统计量负责把预测恢复成实际控制值。",
            "sources": [
              {
                "title": "OpenVLA 原论文",
                "url": "https://arxiv.org/html/2406.09246v3",
                "focus": "§3.1–3.3：视觉编码、256 档动作离散化、动作交叉熵与数据筛选；§5.3：LoRA。"
              },
              {
                "title": "OpenVLA 官方项目页",
                "url": "https://openvla.github.io/",
                "focus": "The OpenVLA Model 与 Parameter-Efficient Fine-Tuning：架构、训练轨迹与适配。"
              },
              {
                "title": "OpenVLA 官方代码",
                "url": "https://github.com/openvla/openvla",
                "focus": "Getting Started 的 predict_action 与 unnorm_key：七维动作预测和数据集尺度恢复。"
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "输入",
                  "单帧图像 + 语言指令"
                ],
                [
                  "视觉特征",
                  "DINOv2 与 SigLIP 拼接后投影到语言空间"
                ],
                [
                  "动作",
                  "7 维末端动作，各维离散为 256 档"
                ],
                [
                  "训练",
                  "约 97 万条机器人轨迹，动作 token 交叉熵"
                ],
                [
                  "执行",
                  "反离散化并按目标数据集恢复尺度，再调用控制接口"
                ]
              ]
            }
          },
          {
            "id": "pi0",
            "title": "π0：用流匹配生成一段连续动作",
            "kicker": "2024 · arXiv:2410.24164",
            "summary": "在预训练 VLM 旁加入动作专家，把当前观测变成具有时间关联的连续动作块。",
            "sections": [
              {
                "title": "动作专家如何接收视觉信息",
                "paragraphs": [
                  "π0 用 PaliGemma 处理多相机图像和语言，并加入约 3 亿参数的动作专家，处理机器人状态与动作向量。两组参数通过注意力交换信息：动作 token 能利用视觉语言上下文，也能看到同一动作块内其他时刻的 token。这样，双臂配合和连续运动可以在整段序列中共同建模。"
                ]
              },
              {
                "title": "流匹配究竟在学习什么",
                "paragraphs": [
                  "训练把示范动作块与随机噪声按比例混合，要求网络预测把混合结果推向真实动作的变化方向，这就是条件流匹配的监督目标。推理从噪声动作块出发，沿学到的方向分步更新，得到连续控制值。相较 OpenVLA 的逐维分类，这个动作头直接学习整段连续动作的条件分布。"
                ]
              },
              {
                "title": "为什么分预训练和后训练",
                "paragraphs": [
                  "预训练混合多种机器人上的自采示范与 Open X-Embodiment 等开放数据，覆盖不同物体、任务与操作状态。随后用目标任务中更连贯、质量更高的示范后训练，让广泛的操作经验收敛到稳定的执行方式。不同机器人通过动作与状态补零、缺失相机屏蔽，共用模型的输入输出形状。"
                ]
              },
              {
                "title": "动作块怎样变成真实时间中的运动",
                "paragraphs": [
                  "论文使用含 50 个未来时刻的动作块，并通过 10 次流场积分生成它。积分次数描述生成过程，动作块长度描述机器人未来的控制序列；二者对应不同的时间。部署端先还原机器人所用的动作维度与尺度，再按控制周期逐项送出指令，刷新观测并请求下一块；论文中的控制频率最高为 50 Hz。"
                ]
              }
            ],
            "takeaway": "π0 的关键变化是连续动作专家与动作分块。阅读系统实现时，把生成动作所需的计算时间、动作块覆盖的时间和控制器发送周期分别看清。",
            "sources": [
              {
                "title": "π0 原论文",
                "url": "https://arxiv.org/html/2410.24164v3",
                "focus": "§IV：PaliGemma、动作专家与条件流匹配；§V：数据和两阶段训练；附录 A-D：动作生成与推理缓存。"
              },
              {
                "title": "Physical Intelligence：π0",
                "url": "https://www.pi.website/blog/pi0",
                "focus": "模型架构、连续控制，以及预训练后继续针对具体任务训练的说明。"
              }
            ],
            "figureId": "pi0",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "输入",
                  "多视角图像、语言、本体状态"
                ],
                [
                  "结构",
                  "PaliGemma 骨干 + 300M 动作专家"
                ],
                [
                  "输出",
                  "50 步连续动作块；不同本体状态与动作补齐"
                ],
                [
                  "目标",
                  "条件流匹配预测动作向量场"
                ],
                [
                  "执行",
                  "原文采用 10 次积分；控制频率与执行步数共同决定反馈间隔"
                ]
              ]
            }
          },
          {
            "id": "grootn1",
            "title": "GR00T N1：视觉语言特征怎样驱动人形机器人的动作块",
            "kicker": "2025 · VLM、动作专家与异构数据",
            "summary": "沿着“图像与指令 → 语义特征 → 带身体状态的动作生成”读架构，再看真实轨迹、仿真与视频如何提供训练目标。",
            "figureId": "grootn1",
            "sections": [
              {
                "title": "两个系统怎样交换信息",
                "paragraphs": [
                  "N1 的视觉语言部分使用 Eagle-2。图像和指令进入 VLM 后，提取中间层 token 作为动作生成的条件；发布的 2.2B 模型使用第 12 层特征。DiT 动作模块通过交叉注意力读取这些特征，同时处理机器人自身状态与带噪动作。图中的两个系统因此是相互连接的神经网络模块，接口是一组连续特征。",
                  "读架构图时先找到三条线：相机和语言提供外部任务信息，身体状态说明当前姿态，动作 token 表示正在生成的未来运动。三条线在动作模块里汇合。"
                ]
              },
              {
                "title": "身体不同，动作如何编码",
                "paragraphs": [
                  "不同机器人使用各自的状态、动作编码 MLP，将不同维数映射到共同的隐藏维度；输出端再用对应的 MLP 还原动作维数。论文一次预测 16 步动作块。这个设计把“机器人关节有多少维”放在接口层处理，让共享 DiT 学习动作序列中的依赖，例如双臂配合和手指与手腕的协同。"
                ]
              },
              {
                "title": "视频里没有机器人动作，怎么训练",
                "paragraphs": [
                  "数据包括真实机器人示范、物理仿真轨迹、神经生成轨迹和人类视频。人类视频通过相邻图像学习潜在动作；生成的机器人视频还能借助逆动力学模型补出伪动作。真实机器人数据则直接提供控制命令。这些标签由对应接口进入共同的动作学习框架。学习这部分时，要同时记录数据来源和标签来源，才能判断模型实际受到什么监督。"
                ]
              },
              {
                "title": "更新哪些参数，执行多少次去噪",
                "paragraphs": [
                  "预训练与单本体后训练都采用动作流匹配：用示范动作和噪声构造中间状态，学习把随机动作逐步变成目标动作的向量场。N1 冻结语言部分，更新视觉编码器、动作 DiT 和本体接口。推理用 4 次去噪生成 16 步动作；论文报告 L40、bf16 下生成一块约 63.9 ms。生成耗时与控制器执行每个动作的周期分别决定系统节奏。"
                ]
              },
              {
                "title": "数据扩展的收益怎样读",
                "paragraphs": [
                  "论文先用相同目标任务的示范量比较预训练策略与从头训练，再在固定后训练设置中比较是否加入神经生成轨迹。图 9 进一步区分潜在动作标签与逆动力学标签：后者的质量依赖可用于训练逆动力学模型的真实数据。这里可以提炼出一条实验思路：分别改变预训练、合成数据和伪标签方式，观察每个环节给最终闭环成功率带来的变化。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测",
                  "图像、任务语言、机器人自身状态"
                ],
                [
                  "VLM 特征",
                  "N1-2B 取 Eagle-2 第 12 层；总参数约 2.2B"
                ],
                [
                  "本体接口",
                  "各本体独立的状态/动作编码器与动作解码器"
                ],
                [
                  "训练",
                  "流匹配；语言部分冻结，视觉与动作模块更新"
                ],
                [
                  "动作块",
                  "预测 16 步；4 次去噪"
                ],
                [
                  "实测配置",
                  "L40、bf16，生成 16 步动作块约 63.9 ms"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "提取视觉语言特征",
                "input": "相机图像 + 指令",
                "output": "Eagle-2 中间层 token"
              },
              {
                "label": "接入身体状态",
                "input": "本体状态 + 带噪动作块",
                "output": "统一隐藏维度的 token"
              },
              {
                "label": "迭代生成",
                "input": "动作 token + VLM 条件",
                "output": "16 步动作表示"
              },
              {
                "label": "解码控制",
                "input": "动作表示 + 本体解码器",
                "output": "对应机器人动作向量"
              }
            ],
            "takeaway": "GR00T N1 把 VLM 特征、身体接口与动作流模型接起来；异构数据的关键在于每种视频怎样获得动作标签。",
            "sources": [
              {
                "title": "GR00T N1 原论文 · 2–4 节",
                "url": "https://arxiv.org/html/2503.14734v1",
                "focus": "N1 架构、冻结范围、动作块、数据标签及对照实验"
              },
              {
                "title": "N1 官方模型卡",
                "url": "https://huggingface.co/nvidia/GR00T-N1-2B",
                "focus": "原始 N1 模型与输入输出接口"
              },
              {
                "title": "N1 代码版本记录",
                "url": "https://github.com/NVIDIA/Isaac-GR00T/releases/tag/n1-release",
                "focus": "与 2025 年 N1 论文对应的版本入口"
              }
            ]
          },
          {
            "id": "pi05",
            "title": "π0.5：把语义子任务接到连续控制",
            "kicker": "2025 · arXiv:2504.16054",
            "summary": "同一模型先决定当前要做的子任务，再用动作专家生成执行这个子任务的连续控制序列。",
            "sections": [
              {
                "title": "整体任务如何变成下一步动作",
                "paragraphs": [
                  "模型读取多相机图像、机器人状态与整体任务，先自回归输出子任务文本，例如把“整理卧室”展开成“拿起枕头”。随后，同一模型的动作专家以当前观测和这条子任务为条件生成动作块。原论文的分解中，低层动作直接依赖子任务文本，整体任务通过高层选择影响执行。"
                ]
              },
              {
                "title": "哪些数据教会模型分解任务",
                "paragraphs": [
                  "相比 π0，π0.5 的训练加入明确的高层子任务监督，以及图像问答、描述和物体定位等网页数据，同时混合家庭移动操作、多环境固定机械臂与跨机器人示范。子任务标注教模型选择接下来做什么；网页任务补充物体与语言语义；机器人轨迹把这些语义连接到实际运动。"
                ]
              },
              {
                "title": "为什么先离散训练，再接连续动作头",
                "paragraphs": [
                  "预训练用 FAST 把动作块压缩成离散 token，与文本任务一起优化下一 token 交叉熵。后训练加入动作专家，同时保留 token 目标并增加连续动作的流匹配损失。这个安排把高效的离散序列训练与连续动作生成结合起来；两种动作表示在注意力中互相隔离，分别从共同观测学习。"
                ]
              },
              {
                "title": "两层输出怎样接到机器人执行",
                "paragraphs": [
                  "部署时先解码高层文本，再用 10 次流场更新生成连续动作；官方示例的动作块含 50 步，覆盖约一秒。控制端按机器人接口送出关节等控制量，随新观测继续决策。相对 π0 中可外接的高层策略，π0.5 在同一套模型权重内衔接两层：文本选定当前目标，连续动作实现具体运动。"
                ]
              }
            ],
            "takeaway": "π0.5 同时改变了任务分解和训练配方：高层语义子任务提供当前意图，低层动作专家完成连续控制，异质数据使两者在同一模型里建立联系。",
            "sources": [
              {
                "title": "π0.5 原论文",
                "url": "https://arxiv.org/html/2504.16054v1",
                "focus": "§IV-A：同一模型的高低层分解；§IV-B：FAST 与流匹配混合目标；§IV-C/D：预训练与后训练数据。"
              },
              {
                "title": "Physical Intelligence：π0.5",
                "url": "https://www.pi.website/blog/pi05",
                "focus": "Training and inference：先生成高层文本、再生成 50 步连续动作块；共训练数据的用途。"
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "条件",
                  "视觉、语言、本体状态与语义子任务"
                ],
                [
                  "预训练",
                  "混合数据上的 FAST 动作 token 预测"
                ],
                [
                  "后训练",
                  "加入动作专家，联合离散监督与连续流匹配"
                ],
                [
                  "分层",
                  "先选择语义子任务，再生成对应控制"
                ],
                [
                  "输出",
                  "50 步动作块，执行时重新接入观察与子任务"
                ]
              ]
            }
          },
          {
            "id": "pi07",
            "title": "π0.7：用上下文说明怎样做，让不同质量的经验都能参与学习",
            "kicker": "2026-04 · 多模态条件与组合泛化",
            "summary": "在 π0、π0.5 的动作专家路线之上，加入视觉历史、子任务、目标图像与质量元数据，使经验在更明确的条件下被学习和调用。",
            "sections": [
              {
                "title": "观察、记忆和目标一起进入模型",
                "paragraphs": [
                  "π0.7 用 Gemma3 4B 视觉语言骨干与 860M 动作专家，总规模约 5B。最多四路相机，每路最多六帧历史，经 MEM 编码器压缩；身体状态线性投影为 token。任务、下一步子任务和目标图像一同进入上下文。目标图像描述即将达到的场景状态，让语言中的空间要求可以落到具体视觉位置。"
                ]
              },
              {
                "title": "训练时的质量，来自已经发生的轨迹",
                "paragraphs": [
                  "数据混合包含示范、自主执行、人类干预、公开机器人数据和人类视频等。训练标签记录实际发生的质量、耗时和出错片段：质量为 1–5 分，耗时由轨迹长度得到。成功、缓慢和失败行为因此在不同条件下进入模型；其中也包含 π*0.6 强化学习产生的经验。读这里时，可以把元数据看成动作的附加条件，帮助模型区分同一任务的执行方式。训练时每条轨迹带着实际表现的标签，部署时再把希望达到的表现写入条件；这两个阶段的信息来源要分开阅读。"
                ]
              },
              {
                "title": "两个学习目标怎样分工",
                "paragraphs": [
                  "VLM 骨干通过 FAST 离散动作 token 的交叉熵学习，动作专家通过流匹配学习连续控制。动作专家读取骨干特征，但其梯度在接口处停止回传；骨干仍由自己的离散监督更新。训练还随机丢弃部分上下文，因而推理可灵活组合语言、元数据和目标图。论文只为每批 25% 的样本加入目标图像，让模型同时学会依赖视觉目标和仅依赖其他条件的控制。"
                ]
              },
              {
                "title": "推理时选择目标质量，再运行异步闭环",
                "paragraphs": [
                  "执行时主动设置期望条件：quality=5、mistake=false，速度采用该任务轨迹长度的第 15 百分位。高层策略给出子任务，BAGEL 初始化的世界模型生成近未来目标图；子任务变化或经过 4 秒时更新目标图。它们异步运行，VLA 始终读取最新结果。动作专家以 5 次去噪预测 50 步，每次执行其中 15 或 25 步，再结合新观察继续预测。"
                ]
              },
              {
                "title": "哪些实验支撑这条研究进展",
                "paragraphs": [
                  "图 7 分别移除自主评估数据与元数据条件，检查经验来源和质量标注的贡献；图 18 再改变混合数据量与任务多样性。结果支持一个具体判断：更多经验的价值与描述经验的条件一起增长。跨本体实验还比较是否加入生成目标图，观察它能否帮助选择适合目标机器人形态的抓取方式。沿 π0.5 继续阅读时，重点追踪上下文新增了什么，以及这些信息如何改变动作生成。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测",
                  "最多 4 路相机、每路最多 6 帧；身体状态线性投影"
                ],
                [
                  "骨干与动作专家",
                  "Gemma3 4B + 860M 动作专家，总规模约 5B"
                ],
                [
                  "训练目标",
                  "骨干 FAST 交叉熵；动作专家流匹配，专家梯度隔离"
                ],
                [
                  "训练元数据",
                  "真实轨迹质量 1–5、实际耗时、人工标注的错误片段"
                ],
                [
                  "推理条件",
                  "选择 quality=5、mistake=false；速度取任务长度第 15 百分位"
                ],
                [
                  "执行循环",
                  "5 次去噪预测 50 步，执行 15 或 25 步；子目标异步更新"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "形成上下文",
                "input": "任务 + 期望质量/速度 + 控制模式",
                "output": "子任务指令与条件提示"
              },
              {
                "label": "生成视觉子目标",
                "input": "当前观察 + 子任务",
                "output": "近未来目标图像"
              },
              {
                "label": "预测连续动作",
                "input": "历史观察 + 身体状态 + 最新上下文",
                "output": "50 步动作块"
              },
              {
                "label": "执行与刷新",
                "input": "前 15 或 25 步动作",
                "output": "新观察；异步更新子任务和子目标"
              }
            ],
            "takeaway": "π0.7 把“经验是怎样完成的”变成可学习的条件；推理再选择期望条件，并用子任务和目标图指导连续动作。",
            "sources": [
              {
                "title": "π0.7 原论文 · III–VII、IX 节",
                "url": "https://arxiv.org/html/2604.15483v1",
                "focus": "知识隔离训练、元数据来源、动作配置与消融"
              },
              {
                "title": "Physical Intelligence · π0.7",
                "url": "https://www.pi.website/blog/pi07",
                "focus": "2026 年 4 月 16 日发布；训练条件与执行时提示的对应关系"
              }
            ]
          }
        ]
      }
    }
  },
  {
    "id": "memory-world-handbook",
    "category": "embodied",
    "title": "让机器人记住、预测并改正：长任务的系统结构",
    "subtitle": "从抽屉取杯的执行记录，理解记忆、世界模型与分层规划",
    "lead": "机器人会抓杯子，还需要知道杯子藏在哪里、刚才为何抓空、什么时候应该换下一步。用一个可运行的小环境，把记忆、预测、规划和动作反馈的职责拆开。",
    "level": "前沿",
    "prerequisites": "观测与动作、Python 条件分支；了解 VLA 和闭环控制。",
    "objectives": [
      "区分当前观测、历史记忆、未来预测与任务计划",
      "用事件反馈更新子任务和抓取策略",
      "理解 MEM、RLT 与具身推理模型各自改变的环节"
    ],
    "sections": [
      {
        "title": "1 · 当前画面为什么不够",
        "paragraphs": [
          "任务是“找到杯子，放到托盘上”。桌子上有左右两个抽屉，杯子在右边。机器人检查左边、发现空、关上之后，相机又看到两个关闭的抽屉。这个画面与开始时一样，但合理动作已经变了：第一次可以检查左边，现在应去右边。",
          "观测只包含当下可见信息，状态还包含不可见的杯子位置、已经检查过什么、上次抓取是否成功。部分可观测任务中，历史帮助形成状态估计。最小记忆可以只是 left_empty=True；复杂系统再把图像历史与语言事件压缩成可查询的表示。"
        ],
        "formula": "记忆更新：m_t = U(m_(t−1), o_t, a_(t−1), feedback_t)\n策略：a_t = π(o_t, m_t, goal)"
      },
      {
        "title": "2 · 四个模块分别回答一个问题",
        "paragraphs": [
          "记忆回答“刚才发生过什么”；世界模型回答“如果这样做，下一步可能发生什么”；高层规划回答“接下来解决哪个子任务”；低层策略回答“这一小段动作如何执行”。评估器再用新观测判断动作效果，把事件送回记忆。它们可以共享网络，职责仍可以分别检查。",
          "在抽屉任务里，记忆保存“左边已检查为空”；规划选“检查右边”；预测模块评估“打开右抽屉能暴露内部物体”；动作策略完成拉开；反馈给出“杯子出现”。随后规划切换为取杯，第一抓滑落时，更新失败事件，再选择侧抓。"
        ]
      },
      {
        "title": "3 · 一个能重现重复错误的小环境",
        "paragraphs": [
          "以下是本文构造的离散模拟：关闭抽屉后历史不可见，顶抓固定滑落，侧抓成功。关闭记忆时，策略会反复打开左抽屉；开启记忆后，会记住已检查的位置以及失败的抓法，最终把杯子放进托盘。环境规则与策略均可直接阅读，适合看清反馈循环。",
          "运行时逐行对照 observation、action、event。两个版本的动作库相同，差别仅在于是否保留两个事件。这里的 success 是该离散环境的任务结果；要评估学习到的机器人策略，应将相同记录方式接到仿真或真机的完整回合。"
        ],
        "code": "# 标准 Python 即可运行：杯子在右抽屉，顶抓会滑落。\nclass Kitchen:\n    def __init__(self):\n        self.drawer = None\n        self.held = False\n        self.done = False\n    def observe(self):\n        if self.done: return 'cup_on_tray'\n        if self.held: return 'cup_in_hand'\n        if self.drawer is None: return 'closed_drawers'\n        return 'empty' if self.drawer == 'left' else 'cup_visible'\n    def step(self, action):\n        if action.startswith('open_'):\n            self.drawer = action.split('_')[1]\n            return 'opened'\n        if action == 'close':\n            self.drawer = None\n            return 'closed'\n        if action == 'grasp_top': return 'slipped'\n        if action == 'grasp_side':\n            self.held = True\n            return 'grasped'\n        if action == 'place':\n            self.held, self.done = False, True\n            return 'placed'\n        raise ValueError(action)\n\ndef run(use_memory):\n    env, memory, trace = Kitchen(), set(), []\n    for _ in range(8):\n        obs = env.observe()\n        if obs == 'cup_on_tray': break\n        if obs == 'closed_drawers':\n            action = 'open_right' if 'left_empty' in memory else 'open_left'\n        elif obs == 'empty':\n            if use_memory: memory.add('left_empty')\n            action = 'close'\n        elif obs == 'cup_visible':\n            action = 'grasp_side' if 'top_failed' in memory else 'grasp_top'\n        else:\n            action = 'place'\n        event = env.step(action)\n        trace.append(action + ':' + event)\n        if use_memory and event == 'slipped': memory.add('top_failed')\n    return env.done, trace\n\nfor enabled in [False, True]:\n    success, trace = run(enabled)\n    print('memory=', enabled, 'success=', success)\n    print(' -> '.join(trace))\n",
        "codeLanguage": "python",
        "expected": "memory= False success= False\nopen_left:opened -> close:closed -> open_left:opened -> close:closed -> open_left:opened -> close:closed -> open_left:opened -> close:closed\nmemory= True success= True\nopen_left:opened -> close:closed -> open_right:opened -> grasp_top:slipped -> grasp_side:grasped -> place:placed"
      },
      {
        "title": "4 · 世界模型怎样进入决策",
        "paragraphs": [
          "把世界模型写成 p(o_(t+1)|o_≤t,a_t)，就能看出它学习的是动作之后的观测。规划器提出几条候选动作序列，世界模型预测各自结果，评分函数依据目标挑选一条，执行少量动作后用真实观测重算。评分可以同时包含距目标的距离、耗时和任务完成事件。",
          "例如从 x=0 移到 x=1，候选动作 [0.4,0.4,0.4] 在模型中终点为 1.2，[0.3,0.3,0.3] 为 0.9；按终点距离，后者得分更好。如果实际第一步只移动 0.21，下一轮预测就从 0.21 开始。预测误差、规划 horizon 与反馈频率要一起观察。",
          "Genie 3 展示可交互环境生成；Cosmos 3 将语言、图像、视频和动作纳入同一模型框架，并展示正向动力学和逆向动力学。读这类工作时，明确输入中有没有动作、输出是未来视频还是控制量，再判断它在你的系统中负责哪一环。"
        ],
        "formula": "正向动力学：(状态, 动作) → 下一状态\n逆向动力学：(前状态, 后状态) → 解释变化的动作"
      },
      {
        "title": "5 · 把 2026 年三个研究方向放回这条链路",
        "paragraphs": [
          "2026 年 3 月的 MEM 用视频编码保存短时细节，用语言记录保存长时上下文。它对应的是“关上抽屉之后仍记得里面为空”，以及在失败后结合历史调整动作方式。",
          "同月的 RLT 从 VLA 内部表示中提取紧凑 RL token，再训练小型 actor/critic，用在线经验改进精细操作。这对应“从反复尝试中更新动作策略”。上下文记忆在本回合影响选择，RL 更新则改变之后的策略参数。",
          "7 月发布的 Gemini Robotics ER 2 面向视频理解和任务编排，可将低层 VLA 或导航接口作为工具，持续根据视频决定下一子任务。它对应“发现杯子已在托盘上，再结束取杯任务”的高层反馈。上述对应关系是帮助理解系统职责的教学映射。"
        ]
      },
      {
        "title": "6 · 用失败案例设计自己的实验",
        "paragraphs": [
          "分别构造“物体离开视野”“同一抓法连续失败”“子任务结束画面相似”三种情况。记忆消融比较是否重复检查；动作适配实验比较相同初始状态下的抓取次数；高层编排实验比较子任务切换是否正确。每条记录都保存发生时间、观测、动作、反馈和记忆变化，才能重建失败发生在哪一环。"
        ],
        "steps": [
          "运行示例，将杯子改到左抽屉，调整对应观测规则。",
          "把顶抓改为成功，检查策略是否在成功后直接放置。",
          "给记忆加入抽屉位置与事件时间，模拟物体被他人移动后的信息更新。",
          "阅读 MEM、RLT 和 ER 2 时，分别标出新增状态、训练目标及执行时更新的内容。"
        ]
      }
    ],
    "exercise": {
      "question": "机器人已记住“杯子在右抽屉”，但有人把杯子移走了。应该保留旧记忆继续执行，还是每一步都清空记忆？",
      "answer": "给记忆保存时间和观测证据。打开右抽屉看到空后，更新该位置状态并触发重新搜索；还保留之前检查和尝试的历史。记忆需要被新证据修正，规划使用的是当前状态估计。"
    },
    "sources": [
      {
        "title": "MEM：长短期具身记忆",
        "url": "https://www.pi.website/research/memory"
      },
      {
        "title": "RLT：高效在线强化学习",
        "url": "https://www.pi.website/research/rlt"
      },
      {
        "title": "Gemini Robotics ER 2：具身推理与编排",
        "url": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-robotics-er-2/"
      },
      {
        "title": "Genie 3：可交互世界模型",
        "url": "https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/"
      },
      {
        "title": "Cosmos 3：模型、任务与论文",
        "url": "https://research.nvidia.com/labs/cosmos-lab/cosmos3/"
      }
    ],
    "resourceIds": [
      "gemini-robotics-er2",
      "pi-recap",
      "pi07",
      "pi-api-beta",
      "stanford-cs224r",
      "isaac-lab",
      "groot17",
      "molmobot",
      "mit-underactuated"
    ],
    "taskTitle": "机器人为什么总去打开同一个空抽屉？",
    "quickSteps": [
      {
        "title": "运行抽屉模拟",
        "text": "直接运行下方 Python 文件。左抽屉为空，右抽屉有杯子；从上方抓取会失败。"
      },
      {
        "title": "看重复动作",
        "text": "无记忆的版本会连续 4 次检查左抽屉。画面恢复原样后，它已经忘记刚才发现了什么。"
      },
      {
        "title": "看两条记忆",
        "text": "有记忆的版本保存 left_empty 与 top_failed，分别改变搜索方向和抓取方式。"
      },
      {
        "title": "移除一条记忆",
        "text": "注释掉添加 top_failed 的语句再运行：机器人仍能找到杯子，却会反复使用失败的抓法。"
      }
    ],
    "quickResult": "仅增加两个事件记录，策略就从反复查空抽屉，变成找到杯子、换抓法并放到托盘。输出展示的是这个小模拟环境中的结果。",
    "track": "foundation",
    "knowledge": {
      "id": "memory-world-handbook",
      "category": "embodied",
      "direction": "world",
      "title": "世界模型、部分可观测与记忆",
      "summary": "世界模型预测动作可能带来的变化，记忆补充当前看不到的信息。二者帮助机器人在长任务中持续更新判断。",
      "essentials": [
        {
          "title": "看不见物体时怎样判断它在哪里？",
          "text": "机器人看到的是观测，真正决定未来的状态还包含画面中没有显示的信息。",
          "paragraphs": [
            "杯子可能位于关闭的抽屉里，相机画面无法直接给出它的位置。部分可观测决策过程用信念状态表示对隐藏状态的概率判断。执行动作后，先用状态转移模型预测新的状态分布；获得观测后，再用观测似然重新加权。这样，历史信息被汇总进当前判断，不必每次从零推断。",
            "更新分为预测和校正：打开抽屉可能改变可见内容，移动物体会改变真实状态；看到杯子则提高相应位置的概率。观测越能区分候选状态，更新越明显。单帧直接预测动作的策略会把相似画面混为一类，带历史或显式状态估计的策略则能区分“尚未检查”和“已经检查为空”。"
          ],
          "equation": {
            "latex": "b_{t+1}(s^\\prime)=\\eta\\,p(o_{t+1}\\mid s^\\prime)\\sum_s p(s^\\prime\\mid s,a_t)b_t(s)",
            "plain": "bₜ₊₁(s′) = η·p(oₜ₊₁ | s′)·∑ₛ p(s′ | s,aₜ)bₜ(s)",
            "terms": [
              {
                "symbol": "s、s′",
                "meaning": "动作前、动作后的隐藏状态"
              },
              {
                "symbol": "bₜ(s)",
                "meaning": "当前根据已有历史判断状态为 s 的概率"
              },
              {
                "symbol": "aₜ、oₜ₊₁",
                "meaning": "本次执行动作、随后收到的观测"
              },
              {
                "symbol": "η",
                "meaning": "归一化系数，使所有状态的概率和为 1"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"bₜ₊₁(s′) = η·p(oₜ₊₁ | s′)·∑ₛ p(s′ | s,aₜ)bₜ(s)\"><mrow><msub><mi>b</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo>=</mo><mi>η</mi><mspace width=\"0.167em\" /><mi>p</mi><mo stretchy=\"false\">(</mo><msub><mi>o</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>∣</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><munder><mo>∑</mo><mi>s</mi></munder><mi>p</mi><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo>∣</mo><mi>s</mi><mo>,</mo><msub><mi>a</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><msub><mi>b</mi><mi>t</mi></msub><mo stretchy=\"false\">(</mo><mi>s</mi><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "b_{t+1}(s^\\prime)=\\eta\\,p(o_{t+1}\\mid s^\\prime)\\sum_s p(s^\\prime\\mid s,a_t)b_t(s)"
          },
          "worked": {
            "title": "一次观测如何改变判断",
            "text": "假定杯子在左、右抽屉的先验各为 0.5；收到某观测的似然分别为 0.9 和 0.1，且杯子没有移动。更新后左边概率为 0.9×0.5/(0.9×0.5+0.1×0.5)=0.9。"
          },
          "plain": [
            "当前画面只显示世界的一部分，杯子可能藏在关闭的抽屉中。机器人可以保留各个位置的可能性，执行动作后先预测变化，再用新观测更新判断；这个汇总称为信念状态。",
            "打开左抽屉并看到空位后，杯子在左边的可能性下降。如果随后有人移动杯子，新证据会继续改变判断。历史提供已有线索，当前观测负责校正，让选择跟随环境变化。"
          ]
        },
        {
          "title": "世界模型怎样帮机器人选择动作？",
          "text": "世界模型提供未来预测，规划器利用这些预测比较动作序列的代价。",
          "paragraphs": [
            "给定当前状态和候选动作序列，世界模型逐步预测后续状态，评分函数累计路径代价与终点代价。规划器选出代价较低的序列，只执行前一段，再从最新观测重新规划。这种滚动方式把长远目标和即时反馈结合起来；预测状态也可以是视觉潜变量，而非人工定义的位置和速度。",
            "预测越远，模型误差越可能沿动力学放大。若单步模型误差至多为 ε，动力学对状态误差的放大率为 L，则误差满足 eₖ₊₁≤L eₖ+ε。较长预测能看到延迟收益，也会增加估计偏差。缩短实际执行段、用新观测重置初态，可以减少持续依赖错误预测的时间。这一误差界要求比较相同动作序列，并指定状态误差的度量。"
          ],
          "equation": {
            "latex": "A^*=\\operatorname{argmin}_{a_{0:H-1}}\\left[\\sum_{k=0}^{H-1}c(\\hat s_k,a_k)+c_T(\\hat s_H)\\right],\\qquad \\hat s_{k+1}=f_\\theta(\\hat s_k,a_k)",
            "plain": "A* = argmin [∑ₖ₌₀ᴴ⁻¹ c(ŝₖ,aₖ) + cT(ŝH)]；ŝₖ₊₁ = fθ(ŝₖ,aₖ)",
            "terms": [
              {
                "symbol": "A*、H",
                "meaning": "选中的动作序列、预测步数"
              },
              {
                "symbol": "ŝₖ",
                "meaning": "模型预测的第 k 步状态"
              },
              {
                "symbol": "c、cT",
                "meaning": "每步代价与终点代价，例如耗时与目标距离"
              },
              {
                "symbol": "fθ",
                "meaning": "根据状态和动作预测下一状态的模型"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"A* = argmin [∑ₖ₌₀ᴴ⁻¹ c(ŝₖ,aₖ) + cT(ŝH)]；ŝₖ₊₁ = fθ(ŝₖ,aₖ)\"><mrow><msup><mi>A</mi><mo>*</mo></msup><mo>=</mo><msub><mo>argmin</mo><mrow><msub><mi>a</mi><mrow><mn>0</mn><mi>:</mi><mi>H</mi><mo>−</mo><mn>1</mn></mrow></msub></mrow></msub><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><msubsup><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>0</mn></mrow><mrow><mi>H</mi><mo>−</mo><mn>1</mn></mrow></msubsup><mi>c</mi><mo stretchy=\"false\">(</mo><msub><mover accent=\"true\"><mi>s</mi><mo>^</mo></mover><mi>k</mi></msub><mo>,</mo><msub><mi>a</mi><mi>k</mi></msub><mo stretchy=\"false\">)</mo><mo>+</mo><msub><mi>c</mi><mi>T</mi></msub><mo stretchy=\"false\">(</mo><msub><mover accent=\"true\"><mi>s</mi><mo>^</mo></mover><mi>H</mi></msub><mo stretchy=\"false\">)</mo><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow><mo>,</mo><mspace width=\"2em\" /><msub><mover accent=\"true\"><mi>s</mi><mo>^</mo></mover><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>f</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mover accent=\"true\"><mi>s</mi><mo>^</mo></mover><mi>k</mi></msub><mo>,</mo><msub><mi>a</mi><mi>k</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "A^*=\\operatorname{argmin}_{a_{0:H-1}}\\left[\\sum_{k=0}^{H-1}c(\\hat s_k,a_k)+c_T(\\hat s_H)\\right],\\qquad \\hat s_{k+1}=f_\\theta(\\hat s_k,a_k)"
          },
          "worked": {
            "title": "误差如何累积",
            "text": "初始误差为零，单步模型误差 ε=1 mm，放大率 L=1.2，则三步的误差上界依次为 1、2.2、3.64 mm。这个上界来自模型误差假设，说明长时预测为何需要反馈校正。"
          },
          "plain": [
            "世界模型学习动作之后会发生什么。给它当前状态与几条候选动作序列，就能预测各条路线的后果。规划器再比较目标距离、耗时等代价，选择预计更合适的一段动作。",
            "连续预测会逐步带入模型误差，因此通常先执行选中序列的前几步。收到新观测后，再从实际位置重新预测。这样既能考虑后续目标，也能及时校正已经出现的运动偏差。"
          ]
        },
        {
          "title": "长短期记忆怎样改变下一步动作？",
          "text": "短时记忆保存动作细节，长时记忆保存任务事件，二者共同支持下一次决策。",
          "paragraphs": [
            "短时视觉历史可以区分杯子正在滑落还是静止，也能保留上次抓取的接触过程；长时记录保存物体位置、已检查区域和此前失败的操作。MEM 用视频编码与语言记忆分别处理这些时间尺度。压缩的目标是保留会影响后续动作的信息，而不是把所有画面等量堆进上下文。",
            "高层模块根据观测与记忆选择子任务，低层策略生成动作，结果评估再把成功、滑落或未找到等事件写回记忆。新证据可以覆盖旧的位置判断，但仍保留过去尝试的历史。这个循环改变的是当前决策上下文；如果根据多次尝试的奖励更新模型参数，才进一步进入策略学习过程。"
          ],
          "equation": {
            "latex": "m_t=U(m_{t-1},o_t,a_{t-1},e_t),\\qquad g_t=P(m_t,o_t,g),\\qquad a_t\\sim\\pi_\\theta(\\cdot\\mid o_t,m_t,g_t)",
            "plain": "mₜ = U(mₜ₋₁,oₜ,aₜ₋₁,eₜ)；gₜ = P(mₜ,oₜ,g)；aₜ ∼ πθ(· | oₜ,mₜ,gₜ)",
            "terms": [
              {
                "symbol": "mₜ、U",
                "meaning": "当前记忆、记忆更新规则"
              },
              {
                "symbol": "eₜ",
                "meaning": "从执行反馈中识别的事件，如滑落或找到目标"
              },
              {
                "symbol": "g、gₜ、P",
                "meaning": "总目标、当前子目标、选择子目标的规划模块"
              },
              {
                "symbol": "πθ",
                "meaning": "根据观测、记忆和子目标产生动作的策略"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"mₜ = U(mₜ₋₁,oₜ,aₜ₋₁,eₜ)；gₜ = P(mₜ,oₜ,g)；aₜ ∼ πθ(· | oₜ,mₜ,gₜ)\"><mrow><msub><mi>m</mi><mi>t</mi></msub><mo>=</mo><mi>U</mi><mo stretchy=\"false\">(</mo><msub><mi>m</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub><mo>,</mo><msub><mi>o</mi><mi>t</mi></msub><mo>,</mo><msub><mi>a</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub><mo>,</mo><msub><mi>e</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>g</mi><mi>t</mi></msub><mo>=</mo><mi>P</mi><mo stretchy=\"false\">(</mo><msub><mi>m</mi><mi>t</mi></msub><mo>,</mo><msub><mi>o</mi><mi>t</mi></msub><mo>,</mo><mi>g</mi><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi>a</mi><mi>t</mi></msub><mi>~</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo>∣</mo><msub><mi>o</mi><mi>t</mi></msub><mo>,</mo><msub><mi>m</mi><mi>t</mi></msub><mo>,</mo><msub><mi>g</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "m_t=U(m_{t-1},o_t,a_{t-1},e_t),\\qquad g_t=P(m_t,o_t,g),\\qquad a_t\\sim\\pi_\\theta(\\cdot\\mid o_t,m_t,g_t)"
          },
          "decision": {
            "title": "记忆与预测各解决哪类缺失信息",
            "text": "记忆恢复过去已经获得、现在看不到的信息；世界模型推测尚未发生的动作后果。抽屉在哪里曾经查空，主要依靠记忆；打开另一个抽屉可能获得什么信息，则进入预测和决策。"
          },
          "plain": [
            "短时记忆保留最近几帧的运动细节，帮助判断杯子是在滑落还是静止；长时记忆保存已检查区域、物体位置和失败事件，帮助机器人在较长任务中继续使用早先获得的信息。",
            "任务规划结合这些记忆选择下一步，动作执行后再写入结果。抓取滑落可以触发换抓法，发现位置变化可以更新物体记录。记忆通过每次观测与反馈不断更新，参与后续决策。"
          ]
        }
      ],
      "diagram": [
        {
          "label": "历史与观测",
          "text": "形成当前状态估计"
        },
        {
          "label": "预测与选择",
          "text": "比较候选动作后果"
        },
        {
          "label": "执行",
          "text": "完成短动作片段"
        },
        {
          "label": "反馈与记忆",
          "text": "更新状态并重新决策"
        }
      ],
      "connections": [
        "vla-handbook",
        "robot-reinforcement"
      ],
      "sources": [
        {
          "title": "MEM：长短期具身记忆",
          "url": "https://www.pi.website/research/memory",
          "focus": "Multimodal memories：短时视频、长时语言与记忆更新。"
        },
        {
          "title": "Cosmos 3 官方项目",
          "url": "https://research.nvidia.com/labs/cosmos-lab/cosmos3/",
          "focus": "Forward Dynamics / Inverse Dynamics：预测变化与推断动作。"
        },
        {
          "title": "Gemini Robotics ER 2",
          "url": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-robotics-er-2/",
          "focus": "Advancing physical agentic capabilities：高层编排与低层控制接口。"
        },
        {
          "title": "MEM 原论文 · 系统与视频编码",
          "url": "https://arxiv.org/html/2603.03596v2",
          "focus": "§III-A–D：高低层分解、摘要监督、分离时空注意力与训练窗口；§IV：记忆消融与纠正实验"
        }
      ],
      "examplePurpose": "抽屉模拟展示当前观测相同、历史不同为何需要不同动作，辅助理解部分可观测与事件记忆。",
      "frontier": {
        "title": "MEM：把长短期记忆带入动作策略",
        "text": "MEM 同时使用近期视频与长期语言记录。视频保留动作过程的细节，语言记录较早的任务事件，让策略在当前画面相同的情况下，依据历史选择不同动作。",
        "url": "https://www.pi.website/research/memory",
        "date": "2026.03.03"
      },
      "flow": {
        "title": "带状态估计的模型预测控制数据流",
        "steps": [
          {
            "label": "更新状态判断",
            "input": "当前图像与传感器读数；历史记忆；上一步动作",
            "operation": "结合上一步动作预测可能发生的变化，再用当前传感器读数校正物体与机器人状态。历史记录补充暂时看不到的信息，新证据更新已有判断，为未来预测提供当前起点。",
            "output": "当前状态估计 ŝ：状态向量；可供规划使用的历史记录"
          },
          {
            "label": "预测候选后果",
            "input": "状态估计 ŝ；规划器提出的 K 条动作序列：[K,H,Da]",
            "operation": "从同一个状态起点分别模拟每条候选序列，把前一步预测状态和下一动作送回世界模型。重复预测得到每条方案的未来状态轨迹，供后续比较目标距离与运动代价。",
            "output": "K 条预测状态轨迹：[K,H+1,Ds]，连同候选动作送去评分"
          },
          {
            "label": "比较任务代价",
            "input": "预测轨迹、候选动作；目标位置与代价定义",
            "operation": "逐步累计每条轨迹的运动代价，再加上终点与任务目标的差距。根据总分选择合适的动作序列，取出即将执行的短片段，使动作选择同时考虑近期运动与后续任务结果。",
            "output": "选中序列的前 m 步动作：[m,Da]，交给控制器"
          },
          {
            "label": "执行并收集反馈",
            "input": "前 m 步动作；当前机器人与环境",
            "operation": "控制器执行这段动作，相机与传感器记录实际状态变化。提取位置变化、接触或滑落等反馈后写入历史，并重新启动状态估计，让下一轮规划从最新实际结果继续计算。",
            "output": "新观测与事件反馈，返回状态判断节点"
          }
        ],
        "caption": "图中比较 K 条、每条 H 步的预测，执行 m 步后重新观测，其中 m 小于 H；Da、Ds 分别是动作与状态的维数。"
      },
      "figures": [
        {
          "id": "dreamerv3",
          "file": "dreamerv3.png",
          "sourceUrl": "https://arxiv.org/pdf/2301.04104v2",
          "paperTitle": "Mastering Diverse Domains through World Models",
          "authors": "Danijar Hafner、Jurgis Pasukonis、Jimmy Ba、Timothy Lillicrap",
          "year": 2023,
          "figure": "Figure 3",
          "page": 3,
          "alt": "DreamerV3 原论文训练机制：左侧由真实观测学习潜在表示、循环状态和重建；右侧从观测起点在潜在空间预测未来，用奖励与价值学习动作策略。",
          "reading": [
            "看左图：编码器 enc 把观测 x 变成潜在表示 z；动作 a 与循环状态 h 一起帮助预测下一个状态。",
            "左图的 dec 负责重建观测，促使潜在状态保留与环境有关的信息。世界模型还学习预测奖励等信号。",
            "看右图：从真实观测得到起点后，在模型内部展开未来。Actor 选择动作，Critic 估计价值，利用预测轨迹改进策略。"
          ],
          "guideIds": [
            "memory-world-handbook",
            "robot-reinforcement"
          ],
          "context": "DreamerV3 原论文的世界模型与 Actor-Critic 训练流程，用于理解在潜在空间中学习行为。",
          "width": 1801,
          "height": 747,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/dreamerv3.png"
        },
        {
          "id": "mem",
          "file": "mem.png",
          "sourceUrl": "https://arxiv.org/pdf/2603.03596v2",
          "paperTitle": "MEM: Multi-Scale Embodied Memory for Vision Language Action Models",
          "authors": "Marcel Torne、Karl Pertsch 等",
          "year": 2026,
          "figure": "Figure 2",
          "page": 4,
          "alt": "MEM 系统原图：高层模型结合当前图像、任务目标和语言记忆，更新记忆并生成子任务；低层模型把短时视频记忆与子任务结合，经动作专家输出连续动作。",
          "reading": [
            "先看左侧高层模型：任务指令、当前图像和已有语言记忆一起输入；模型输出下一步子任务，并更新已经完成哪些步骤的文字记录。",
            "沿中间虚线看：子任务交给右侧低层策略。低层视频编码器读取最近一段观测，保留运动和短时遮挡信息。",
            "最后看右上角：动作专家根据子任务和视频特征，从噪声生成连续动作块。两类记忆分别承担长任务进度和眼前动作上下文。"
          ],
          "guideIds": [
            "memory-world-handbook"
          ],
          "context": "Figure 2 展示文字长期记忆与视频短期记忆的分工，以及高层子任务如何接入低层连续控制。",
          "width": 1801,
          "height": 513,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/mem.png"
        }
      ],
      "diagrams": [
        {
          "id": "world-belief-update",
          "file": "world-belief-update.svg",
          "guideId": "memory-world-handbook",
          "sectionIndex": 0,
          "title": "看见右侧为空，位置概率随之更新",
          "caption": "看到右抽屉为空后，用观测似然调整两个位置的概率，左侧的判断从 0.5 上升到 0.9。",
          "alt": "左右面板分别为观察前后，抽屉图下方的概率柱从相等变为左高右低，并注明先验与似然假设。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/world-belief-update.svg"
        },
        {
          "id": "world-candidate-rollouts",
          "file": "world-candidate-rollouts.svg",
          "guideId": "memory-world-handbook",
          "sectionIndex": 1,
          "title": "先预测三条路线，再选择短段执行",
          "caption": "三条虚线路线来自模型预测，右侧成本选中 B；深色的起始段是本次真正执行的动作。",
          "alt": "平面中三条候选轨迹绕向目标，A穿过障碍，B从上方绕行，C从下方绕行；示意成本分别为十、三、五。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/world-candidate-rollouts.svg"
        }
      ],
      "readings": {
        "title": "从当前观察，走向长短期记忆",
        "intro": "MEM 把语言摘要和视觉历史接进 VLA，让长期任务状态与近期运动各有对应的表示。",
        "overview": {
          "columns": [
            "论文",
            "要解决的问题",
            "方法变化"
          ],
          "rows": [
            [
              "MEM · 多尺度具身记忆",
              "机器人怎样记住几分钟前的任务状态和几秒前的动作？",
              "语言摘要管理长期事件，压缩视频历史支持短期控制。"
            ]
          ]
        },
        "lessons": [
          {
            "id": "mem",
            "title": "MEM：用两种记忆接住长任务与短动作",
            "kicker": "2026 · 视觉历史与语言记忆",
            "figureId": "mem",
            "summary": "过去几秒的图像帮助调整抓取，过去几分钟的文字记录帮助决定下一步。MEM 把两类记忆分别接到低层动作和高层子任务。",
            "sections": [
              {
                "title": "同一张当前图像，可能对应不同任务状态",
                "paragraphs": [
                  "只看当前图像，模型可能分不清一只盘子是否已经洗过，也可能看不见刚被手臂遮住的物体。前者需要记住已完成的事件，后者需要保留近期运动与位置。MEM 分别用文字摘要和密集视觉历史表示这两类信息。"
                ]
              },
              {
                "title": "高层模型怎样更新语言记忆",
                "paragraphs": [
                  "高层输入任务、当前观察和上一次摘要，输出下一条子任务与更新后的摘要。训练时，已有子任务标注和成功／失败标记交给语言模型生成摘要标签；高层模型学习这些记忆更新。摘要会合并重复记录、删去无关细节，使长期状态保持紧凑。"
                ]
              },
              {
                "title": "视频编码怎样保留短期细节",
                "paragraphs": [
                  "每帧先拆成图块，在帧内做空间注意力；每隔四层，再沿同一图块位置做带因果掩码的时间注意力。时间信息汇入当前帧后，上层只把当前帧的表示交给 VLA，保持与单帧输入相同的视觉 token 数。历史关节状态各经线性投影成为一个 token。"
                ]
              },
              {
                "title": "训练窗口与执行循环如何连接",
                "paragraphs": [
                  "π0.6-MEM 预训练读取六个观察，间隔一秒。后训练实验把窗口扩至最多 18 帧、覆盖 54 秒。高层通过子任务指导低层，低层结合短期历史生成连续动作块；实机使用实时动作块衔接实现异步推理。",
                  "模型同时学习 FAST 动作 token 和流匹配动作；动作专家的梯度在骨干接口处停止。抓取失败后，历史输入改变，模型可调整动作策略，执行中的上下文适应由新观察驱动。"
                ]
              },
              {
                "title": "消融怎样拆开两种记忆的作用",
                "paragraphs": [
                  "论文分别去掉视频记忆、语言记忆，或把压缩摘要换成直接拼接全部子任务。再在相同骨干上比较平均池化历史和仅保存本体状态。厨房长任务检验完成事件的记录，遮挡、计数和重新抓取任务检验短期信息；失败后的人工纠正数据则教模型利用历史改变策略。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "高层输入 / 输出",
                  "任务、观察、旧摘要 → 子任务与新摘要"
                ],
                [
                  "低层输入 / 输出",
                  "近期视觉与本体历史、子任务 → 连续动作块"
                ],
                [
                  "视觉压缩",
                  "帧内空间注意力 + 跨帧因果注意力；只输出当前帧表示"
                ],
                [
                  "训练窗口",
                  "预训练 6 个观察、间隔 1 秒；后训练最长 18 帧 / 54 秒"
                ],
                [
                  "执行衔接",
                  "高层语义更新 + 低层实时动作块；两种时间尺度分工"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "更新语义记忆",
                "input": "当前观察 + 任务 + 旧摘要",
                "output": "下一子任务 + 新摘要"
              },
              {
                "label": "汇集视觉历史",
                "input": "近期相机帧 + 本体状态",
                "output": "含时间信息的当前视觉表示"
              },
              {
                "label": "条件动作生成",
                "input": "子任务 + 视觉历史表示 + 状态",
                "output": "连续动作块"
              },
              {
                "label": "执行并反馈",
                "input": "当前动作块",
                "output": "新观察，进入高低层下一轮更新"
              }
            ],
            "takeaway": "文字记忆保留“已经做过什么”，视频记忆保留“刚才怎样发生”；子任务把两层策略连接起来。",
            "sources": [
              {
                "title": "MEM 原论文 · 系统与视频编码",
                "url": "https://arxiv.org/html/2603.03596v2",
                "focus": "§III-A–D：高低层分解、摘要监督、分离时空注意力与训练窗口；§IV：记忆消融与纠正实验"
              },
              {
                "title": "Physical Intelligence · 长短期记忆",
                "url": "https://www.pi.website/research/memory",
                "focus": "不同时间尺度、记忆更新与真实机器人操作的可视化"
              }
            ]
          }
        ]
      }
    }
  },
  {
    "id": "robot-reinforcement",
    "category": "embodied",
    "title": "机器人强化学习与全身运动控制",
    "subtitle": "强化学习依据行动结果改进策略，优化长期回报。机器人中的核心问题，是如何定义反馈并有效利用有限交互。",
    "lead": "强化学习依据行动结果改进策略，优化长期回报。机器人中的核心问题，是如何定义反馈并有效利用有限交互。",
    "level": "进阶",
    "track": "foundation",
    "prerequisites": "",
    "objectives": [],
    "sections": [],
    "sources": [
      {
        "title": "MIT Underactuated · Dynamic Programming",
        "url": "https://underactuated.mit.edu/dp.html",
        "focus": "Value functions 与 Bellman equation：回报、价值函数和最优控制。"
      },
      {
        "title": "MIT Underactuated · Policy Search",
        "url": "https://underactuated.mit.edu/policy_search.html",
        "focus": "Policy Gradients 与 Actor-Critic：策略如何利用回报或价值估计更新。"
      },
      {
        "title": "RLT：高效在线强化学习",
        "url": "https://www.pi.website/research/rlt",
        "focus": "Adapting VLA Models：RL token、actor/critic 与参考动作条件。"
      }
    ],
    "resourceIds": [
      "mit-underactuated",
      "pi-api-beta",
      "pi-recap",
      "stanford-cs224r"
    ],
    "knowledge": {
      "id": "robot-reinforcement",
      "category": "embodied",
      "direction": "rl",
      "title": "强化学习与运动控制：从 PPO 到人形技能",
      "summary": "先分清价值学习、策略梯度与 Actor–Critic，再读 PPO、SAC 和模型式方法。结合 SONIC、LATENT、AdaPT 与 ATHLETE，看人体动作怎样变成全身技能，球与身体反馈怎样参与每次控制。",
      "essentials": [
        {
          "title": "最后才给奖励怎样教会前面的动作？",
          "text": "强化学习优化未来奖励的累计值，价值估计把最终结果与较早的选择联系起来。",
          "paragraphs": [
            "奖励评价一步结果，回报把未来奖励按折扣累加。夹爪接近物体时可能没有奖励，完成放置才得到成功奖励；学习必须判断哪些早期动作增加了最终成功概率。动作价值 Q 表示从某状态先做某动作、之后遵循当前策略时的期望回报，因此它评价的是长期后果，而不只是当下得分。",
            "Bellman 关系将当前动作价值拆成即时奖励和下一状态的折扣价值。Actor-Critic 中，critic 用这类目标拟合价值，actor 则提高预计价值较高的动作的概率或输出。终止状态之后的价值为零。价值估计是训练得到的预测，actor 的改进质量取决于 critic 是否准确。也可以限制策略每次改变的幅度，减少价值估计尚未跟上的影响。"
          ],
          "equation": {
            "latex": "G_t=\\sum_{k=0}^{\\infty}\\gamma^k r_{t+k},\\qquad Q^\\pi(s,a)=\\mathbb E\\!\\left[r+\\gamma(1-d)\\,\\mathbb E_{a^\\prime\\sim\\pi(\\cdot\\mid s^\\prime)}Q^\\pi(s^\\prime,a^\\prime)\\right]",
            "plain": "Gₜ = ∑ₖ γᵏrₜ₊ₖ；Qπ(s,a) = E[r + γ(1−d)·Eₐ′∼π Qπ(s′,a′)]",
            "terms": [
              {
                "symbol": "Gₜ、rₜ",
                "meaning": "从 t 起的折扣回报、时刻 t 的奖励"
              },
              {
                "symbol": "γ",
                "meaning": "折扣系数，决定未来奖励的权重"
              },
              {
                "symbol": "Qπ、π",
                "meaning": "遵循策略 π 的动作价值、动作选择策略"
              },
              {
                "symbol": "s′、d",
                "meaning": "下一状态、是否已终止的 0/1 标记"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Gₜ = ∑ₖ γᵏrₜ₊ₖ；Qπ(s,a) = E[r + γ(1−d)·Eₐ′∼π Qπ(s′,a′)]\"><mrow><msub><mi>G</mi><mi>t</mi></msub><mo>=</mo><munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>0</mn></mrow><mrow><mo>∞</mo></mrow></munderover><msup><mi>γ</mi><mi>k</mi></msup><msub><mi>r</mi><mrow><mi>t</mi><mo>+</mo><mi>k</mi></mrow></msub><mo>,</mo><mspace width=\"2em\" /><msup><mi>Q</mi><mi>π</mi></msup><mo stretchy=\"false\">(</mo><mi>s</mi><mo>,</mo><mi>a</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mi>r</mi><mo>+</mo><mi>γ</mi><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>d</mi><mo stretchy=\"false\">)</mo><mspace width=\"0.167em\" /><msub><mi mathvariant=\"double-struck\">E</mi><mrow><msup><mi>a</mi><mi>′</mi></msup><mi>~</mi><mi>π</mi><mo stretchy=\"false\">(</mo><mo>·</mo><mo>∣</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo></mrow></msub><msup><mi>Q</mi><mi>π</mi></msup><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo>,</mo><msup><mi>a</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
            "mathmlSource": "G_t=\\sum_{k=0}^{\\infty}\\gamma^k r_{t+k},\\qquad Q^\\pi(s,a)=\\mathbb E\\!\\left[r+\\gamma(1-d)\\,\\mathbb E_{a^\\prime\\sim\\pi(\\cdot\\mid s^\\prime)}Q^\\pi(s^\\prime,a^\\prime)\\right]"
          },
          "worked": {
            "title": "成功奖励怎样影响前一步",
            "text": "若连续奖励为 0、0、1，γ=0.9，则开始时的回报为 0+0.9×0+0.9²×1=0.81。虽然开始时没有即时奖励，早期动作仍可通过最终成功获得学习信号。"
          },
          "plain": [
            "奖励描述一步结果，回报累计后续奖励。杯子放稳时获得成功奖励，早先的接近和抓取也会因此得到学习信号。价值函数用经验估计一次选择对未来回报的影响。",
            "价值网络负责评分，策略网络负责选动作，两者合称演员与评论家方法（Actor-Critic）。评分把即时奖励与下一状态的预计回报结合起来，策略再调整选择，让预计更有利的动作更容易出现。"
          ]
        },
        {
          "title": "为什么需要区分离线与在线训练？",
          "text": "离线训练无法补采策略想尝试的动作，在线训练则能用新交互检验并更新估计。",
          "paragraphs": [
            "离线强化学习只能使用固定数据集。某状态下若从未记录过一类动作，critic 对其价值仍可能输出很高的数值；actor 又会主动寻找这些高估区域，下一步价值目标继续使用高估结果，误差便可能自我强化。常见处理是让策略靠近数据支持的行为，或对缺少证据的动作采用更保守的价值估计。",
            "在线学习让当前策略实际执行动作，把新状态、奖励和终止信号加入数据，再更新 actor 与 critic，从而获得验证预测的机会。在线不等于只用最新一次经验，离策略方法可以复用回放缓冲区。离线预训练再在线适配，连接的是数据来源与交互方式，具体损失仍由算法选择。"
          ],
          "equation": {
            "latex": "y=r+\\gamma(1-d)Q_{\\bar\\phi}(s^\\prime,\\pi_{\\bar\\theta}(s^\\prime)),\\qquad \\mathcal L_Q=\\mathbb E_{(s,a,r,s^\\prime,d)\\sim\\mathcal D}\\!\\left[(Q_\\phi(s,a)-y)^2\\right]",
            "plain": "y = r + γ(1−d)Qφ̄(s′,πθ̄(s′))；LQ = E𝒟[(Qφ(s,a)−y)²]",
            "terms": [
              {
                "symbol": "𝒟",
                "meaning": "历史数据集或在线回放缓冲区"
              },
              {
                "symbol": "y",
                "meaning": "利用奖励与下一状态价值构造的训练目标"
              },
              {
                "symbol": "φ、θ",
                "meaning": "critic 和确定性 actor 的参数"
              },
              {
                "symbol": "φ̄、θ̄",
                "meaning": "用于稳定目标的缓慢更新参数；本式是一种常见确定性 actor-critic 形式"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"y = r + γ(1−d)Qφ̄(s′,πθ̄(s′))；LQ = E𝒟[(Qφ(s,a)−y)²]\"><mrow><mi>y</mi><mo>=</mo><mi>r</mi><mo>+</mo><mi>γ</mi><mo stretchy=\"false\">(</mo><mn>1</mn><mo>−</mo><mi>d</mi><mo stretchy=\"false\">)</mo><msub><mi>Q</mi><mrow><mover><mi>ϕ</mi><mo stretchy=\"true\">¯</mo></mover></mrow></msub><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo>,</mo><msub><mi>π</mi><mrow><mover><mi>θ</mi><mo stretchy=\"true\">¯</mo></mover></mrow></msub><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msub><mi mathvariant=\"script\">L</mi><mi>Q</mi></msub><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mrow><mo stretchy=\"false\">(</mo><mi>s</mi><mo>,</mo><mi>a</mi><mo>,</mo><mi>r</mi><mo>,</mo><msup><mi>s</mi><mi>′</mi></msup><mo>,</mo><mi>d</mi><mo stretchy=\"false\">)</mo><mi>~</mi><mi mathvariant=\"script\">D</mi></mrow></msub><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo stretchy=\"false\">(</mo><msub><mi>Q</mi><mi>ϕ</mi></msub><mo stretchy=\"false\">(</mo><mi>s</mi><mo>,</mo><mi>a</mi><mo stretchy=\"false\">)</mo><mo>−</mo><mi>y</mi><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
            "mathmlSource": "y=r+\\gamma(1-d)Q_{\\bar\\phi}(s^\\prime,\\pi_{\\bar\\theta}(s^\\prime)),\\qquad \\mathcal L_Q=\\mathbb E_{(s,a,r,s^\\prime,d)\\sim\\mathcal D}\\!\\left[(Q_\\phi(s,a)-y)^2\\right]"
          },
          "worked": {
            "title": "高估会怎样传播",
            "text": "设即时奖励为 0，γ=0.9，下一状态某个无数据支持的动作被误估为价值 10，则当前目标会变成 9。即使此前没有成功经验，这个虚高数值也会沿价值目标向前传播。"
          },
          "plain": [
            "离线训练使用已经收集好的记录。数据很少覆盖的动作，其价值估计可能偏高，策略又会追逐这些高分。让策略靠近已有行为，或调低证据不足动作的评分，有助于稳定学习。",
            "在线训练把当前策略放进环境，获得新的状态、奖励与结果，再更新评分和选择方式。旧经验还可以保留并重复利用；离线预训练接在线适配，让已有数据与新反馈共同发挥作用。"
          ]
        },
        {
          "title": "已有机器人策略怎样继续学得更好？",
          "text": "残差策略直接叠加动作修正，RLT 则复用 VLA 表征和参考动作来学习小型策略。",
          "paragraphs": [
            "残差控制把最终动作写成基础控制器动作加上学习到的修正。基础控制器负责已有能力，学习器集中处理接触偏差、摩擦或其他系统误差；奖励评价合成动作的实际结果。两项动作必须采用相同坐标、单位和控制语义，加法才有意义。修正幅度和基础策略质量共同影响探索范围。",
            "RLT 先学习一个紧凑 token 汇总 VLA 内部表征，再在固定表示上训练小型 actor 和 critic；actor 同时接收 VLA 的参考动作块，并通过奖励学习调整。其参考动作条件和正则化使适配保持已有行为基础，但结构上不要求输出等于参考动作加残差；它与严格加法残差控制存在区别。这里的学习对象包含整段动作之间的关联。"
          ],
          "equation": {
            "latex": "a_t=a_t^{\\rm base}+\\delta_\\theta(o_t),\\qquad A_t^{\\rm RLT}\\sim\\pi_\\theta(\\cdot\\mid z_t^{\\rm RL},A_t^{\\rm VLA})",
            "plain": "残差控制：aₜ = aₜbase + δθ(oₜ)；RLT 条件策略：AₜRLT ∼ πθ(· | zₜRL,AₜVLA)",
            "terms": [
              {
                "symbol": "aₜbase、δθ",
                "meaning": "基础控制器动作、学习到的同语义修正量"
              },
              {
                "symbol": "zₜRL",
                "meaning": "从 VLA 内部表示提取的紧凑 RL token"
              },
              {
                "symbol": "AₜVLA、AₜRLT",
                "meaning": "VLA 的参考动作块、适配策略生成的动作块"
              },
              {
                "symbol": "πθ",
                "meaning": "在紧凑表示和参考动作条件下学习的策略"
              }
            ],
            "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"残差控制：aₜ = aₜbase + δθ(oₜ)；RLT 条件策略：AₜRLT ∼ πθ(· | zₜRL,AₜVLA)\"><mrow><msub><mi>a</mi><mi>t</mi></msub><mo>=</mo><msubsup><mi>a</mi><mi>t</mi><mrow><mi mathvariant=\"normal\">b</mi><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">e</mi></mrow></msubsup><mo>+</mo><msub><mi>δ</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>o</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"2em\" /><msubsup><mi>A</mi><mi>t</mi><mrow><mi mathvariant=\"normal\">R</mi><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">T</mi></mrow></msubsup><mi>~</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo>∣</mo><msubsup><mi>z</mi><mi>t</mi><mrow><mi mathvariant=\"normal\">R</mi><mi mathvariant=\"normal\">L</mi></mrow></msubsup><mo>,</mo><msubsup><mi>A</mi><mi>t</mi><mrow><mi mathvariant=\"normal\">V</mi><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">A</mi></mrow></msubsup><mo stretchy=\"false\">)</mo></mrow></math>",
            "mathmlSource": "a_t=a_t^{\\rm base}+\\delta_\\theta(o_t),\\qquad A_t^{\\rm RLT}\\sim\\pi_\\theta(\\cdot\\mid z_t^{\\rm RL},A_t^{\\rm VLA})"
          },
          "decision": {
            "title": "哪些量在适配时更新",
            "text": "残差方案更新修正策略；RLT 的在线阶段重点更新小型 actor/critic，复用此前得到的表示。二者都利用基础策略已有能力，避免把每次任务改进都变成完整大模型训练。"
          },
          "plain": [
            "残差策略学习加在基础动作上的修正量，适合把已有动作进一步调准。两部分采用相同单位和坐标约定，最终动作由它们相加得到，训练奖励评价合成动作的实际效果。",
            "另一种方法先从大模型提取紧凑特征，再训练小型策略。RLT 同时提供这些特征和大模型建议的动作块，让小模型利用环境奖励学习调整，复用已有感知知识和动作经验。"
          ]
        }
      ],
      "comparison": {
        "headers": [
          "概念",
          "主要回答的问题"
        ],
        "rows": [
          [
            "模仿学习",
            "示范者在这个观测下怎么做？"
          ],
          [
            "强化学习",
            "怎样行动能获得更高长期回报？"
          ],
          [
            "世界模型",
            "执行这个动作后可能发生什么？"
          ]
        ]
      },
      "connections": [
        "action-policy-handbook",
        "vla-handbook",
        "llm-post-training"
      ],
      "sources": [
        {
          "title": "OpenAI Spinning Up · Kinds of RL Algorithms",
          "url": "https://spinningup.openai.com/en/latest/spinningup/rl_intro2.html",
          "focus": "模型、策略优化、Q-learning 与 actor-critic 的关系"
        },
        {
          "title": "Watkins & Dayan · Q-learning (1992)",
          "url": "https://link.springer.com/article/10.1007/BF00992698",
          "focus": "用下一状态最大 Q 值更新当前动作价值"
        },
        {
          "title": "Mnih et al. · Human-level control through deep reinforcement learning",
          "url": "https://storage.googleapis.com/deepmind-media/dqn/DQNNaturePaper.pdf",
          "focus": "Methods：经验回放、目标网络与离散动作价值"
        },
        {
          "title": "Williams · REINFORCE (1992)",
          "url": "https://doi.org/10.1007/BF00992696",
          "focus": "随机策略的梯度更新与基线"
        },
        {
          "title": "Mnih et al. · Asynchronous Methods for Deep Reinforcement Learning",
          "url": "https://arxiv.org/abs/1602.01783",
          "focus": "异步 actor-critic 与多步优势估计"
        },
        {
          "title": "Stable Baselines3 · A2C",
          "url": "https://stable-baselines3.readthedocs.io/en/master/modules/a2c.html",
          "focus": "A3C 的同步版本与动作空间支持"
        },
        {
          "title": "Schulman et al. · Trust Region Policy Optimization",
          "url": "https://arxiv.org/abs/1502.05477",
          "focus": "带平均 KL 约束的策略更新"
        },
        {
          "title": "Schulman et al. · Proximal Policy Optimization Algorithms",
          "url": "https://arxiv.org/pdf/1707.06347",
          "focus": "第 3 节裁剪目标、第 5 节算法与公式 9 的价值／熵项"
        },
        {
          "title": "OpenAI Spinning Up · PPO",
          "url": "https://spinningup.openai.com/en/latest/algorithms/ppo.html",
          "focus": "Key Equations：正负优势的分段式与裁剪后平台"
        },
        {
          "title": "Schulman et al. · Generalized Advantage Estimation",
          "url": "https://arxiv.org/pdf/1506.02438",
          "focus": "第 3 节：折扣 TD 残差和与偏差／方差权衡"
        },
        {
          "title": "Lillicrap et al. · Continuous control with deep reinforcement learning",
          "url": "https://arxiv.org/abs/1509.02971",
          "focus": "确定性 actor、Q critic 与回放"
        },
        {
          "title": "Fujimoto et al. · Addressing Function Approximation Error in Actor-Critic Methods",
          "url": "https://arxiv.org/abs/1802.09477",
          "focus": "双 Q、延迟策略更新、目标动作平滑"
        },
        {
          "title": "OpenAI Spinning Up · TD3",
          "url": "https://spinningup.openai.com/en/latest/algorithms/td3.html",
          "focus": "Key Equations 与三项修正的具体更新式"
        },
        {
          "title": "Haarnoja et al. · Soft Actor-Critic Algorithms and Applications",
          "url": "https://arxiv.org/html/1812.05905v2",
          "focus": "第 4–5 节：soft Bellman、随机 actor 与自动温度调整"
        },
        {
          "title": "Kumar et al. · Conservative Q-Learning",
          "url": "https://arxiv.org/abs/2006.04779",
          "focus": "离线数据分布偏移与保守 Q 正则项"
        },
        {
          "title": "Kostrikov et al. · Implicit Q-Learning",
          "url": "https://arxiv.org/abs/2110.06169",
          "focus": "上 expectile 价值拟合与优势加权行为克隆"
        },
        {
          "title": "Hafner et al. · DreamerV3",
          "url": "https://arxiv.org/abs/2301.04104",
          "focus": "从经验学习世界模型，在想象轨迹中改进策略"
        },
        {
          "title": "Hansen et al. · TD-MPC2",
          "url": "https://arxiv.org/html/2310.16828v2",
          "focus": "第 3 节：潜空间轨迹优化、策略先验与终端价值"
        },
        {
          "title": "Isaac Lab · Reinforcement Learning Library Comparison",
          "url": "https://isaac-sim.github.io/IsaacLab/main/source/overview/reinforcement-learning/rl_frameworks.html",
          "focus": "Feature Comparison：RSL-RL、RL-Games、SKRL、SB3"
        },
        {
          "title": "Isaac Lab · Reinforcement Learning Scripts",
          "url": "https://isaac-sim.github.io/IsaacLab/main/source/overview/reinforcement-learning/rl_existing_scripts.html",
          "focus": "Franka reach 与 ANYmal locomotion 官方训练入口"
        },
        {
          "title": "RSL-RL 官方仓库",
          "url": "https://github.com/leggedrobotics/rsl_rl",
          "focus": "面向机器人、在 GPU 上运行的 PPO 训练实现"
        },
        {
          "title": "Ouyang et al. · InstructGPT",
          "url": "https://arxiv.org/html/2203.02155v1",
          "focus": "第 3.5 节与附录 C.4：PPO、奖励模型、价值函数、SFT 参考模型"
        },
        {
          "title": "Shao et al. · DeepSeekMath",
          "url": "https://arxiv.org/html/2402.03300v3",
          "focus": "第 4.1 节、图 4、公式 3：GRPO 与组内相对优势"
        },
        {
          "title": "Xu et al. · RL Token: Bootstrapping Online RL with VLA Models",
          "url": "https://arxiv.org/html/2604.23073v1",
          "focus": "IV-B 公式 3–5、附录 B：TD3 双 Q、固定方差 actor、参考动作正则"
        },
        {
          "title": "Physical Intelligence · Precise Manipulation with Efficient Online RL",
          "url": "https://www.pi.website/research/rlt",
          "focus": "RL token 的结构、冻结骨干与在线动作块改进"
        },
        {
          "title": "RMA · 原论文",
          "url": "https://arxiv.org/html/2107.04034v1",
          "focus": "§III 两阶段训练与异步部署；§IV 观测、动作和 PPO；表 II 消融"
        },
        {
          "title": "RMA · 作者项目页与实机视频",
          "url": "https://ashish-kmr.github.io/rma-legged-robots/",
          "focus": "负载、油滑地面与复杂地形的实机表现"
        },
        {
          "title": "Learning to Walk in Minutes · 原论文",
          "url": "https://arxiv.org/html/2109.11978v3",
          "focus": "§2 PPO 批量与超时；§3 地形、观测和迁移；图 4 并行数量实验；附录 A.2"
        },
        {
          "title": "Legged Gym · 作者项目页",
          "url": "https://leggedrobotics.github.io/legged_gym/",
          "focus": "论文、开源训练框架与机器人演示"
        },
        {
          "title": "Legged Gym · 官方代码",
          "url": "https://github.com/leggedrobotics/legged_gym",
          "focus": "环境配置、奖励计算、机器人状态及 PPO 训练接口"
        }
      ],
      "frontier": {
        "title": "RLT：复用 VLA 表征进行在线适配",
        "text": "RLT 把冻结 VLA 的内部表示压缩为 RL token，让小型 actor/critic 利用参考动作和环境反馈更新策略。基础模型的表示复用与在线策略学习在这里衔接。",
        "url": "https://www.pi.website/research/rlt",
        "date": "2026.03.19"
      },
      "flow": {
        "title": "PPO 的数据流：一批新轨迹怎样更新策略",
        "steps": [
          {
            "label": "采集近期轨迹",
            "input": "冻结的采样策略；N 个并行环境的观测",
            "operation": "冻结 πold，保存观测、实际动作、奖励、终止标记、旧 log 概率和旧价值估计。连续动作使用概率密度；多维动作的联合 log 概率通常由各维相加得到。",
            "output": "N × T 条转移：状态、动作、奖励、旧 log 概率与价值"
          },
          {
            "label": "估计优势与回报",
            "input": "本批奖励、旧价值、终止及截断标记",
            "operation": "先计算一步 TD 残差 δ，再从轨迹末端向前递推优势。λ 越小，越依赖 critic 的短期估计；λ 越大，越多保留后续奖励。真实终止的后继价值为零；时间上限或采样截断可用最后观测的价值补足后续回报，优势递推在边界停止。",
            "output": "固定的优势 Â 与价值回归目标 R̂"
          },
          {
            "label": "更新策略与价值",
            "input": "轨迹小批量；新策略概率与旧概率；优势",
            "operation": "计算新旧概率比，最大化裁剪策略项；同时拟合 critic，并按设置加入熵奖励。同一批轨迹分成小批量更新若干轮，跟踪 KL 与裁剪比例。",
            "output": "更新后的 actor 与 critic"
          },
          {
            "label": "刷新采样策略",
            "input": "完成本批更新的策略参数",
            "operation": "用更新后的 actor 替换采样策略，重新运行环境。新的状态分布与动作概率进入下一批数据，再回到优势估计。",
            "output": "新一轮轨迹；循环回到采样节点"
          }
        ],
        "caption": "N 为环境数量，T 为每个环境本轮采样步数。PPO 使用近期策略数据；SAC 与 TD3 的历史回放循环在下文对照。"
      },
      "figures": [
        {
          "id": "sonic",
          "paperTitle": "SONIC: Supersizing Motion Tracking for Natural Humanoid Whole-Body Control",
          "authors": "Zhengyi Luo、Ye Yuan、Tingwu Wang 等",
          "year": 2025,
          "figure": "Figure 6",
          "page": 14,
          "alt": "SONIC 架构原图：运动学规划器、VR 工具和人体运动生成器提供不同形式的运动指令；三种编码器把指令映射到统一运动 token，分别通过机器人运动解码器和机器人控制解码器输出。",
          "reading": [
            "从左向右辨认指令：Robot Motion 是机器人参考运动，Human Motion 是人体运动，Hybrid 则组合 VR 上身关键点与机器人腿部运动。三路输入各有对应的编码器。",
            "看中间的 Quantizer：不同来源的运动进入统一 token 空间。上层可以更换手柄、VR 或人体视频接口，下层继续使用同一个控制策略。",
            "看右侧两个出口：Robot Motion Decoder 重建运动，Robot Control Decoder 生成控制动作。正文再把控制动作接到目标关节位置与 PD 控制器，就能看清从运动意图到电机执行的路径。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "Figure 6 展示 SONIC 的统一运动接口。截图采用 2026 年 8 月更新的 v4，论文首发于 2025 年 11 月。",
          "file": "sonic.png",
          "src": "./assets/papers/sonic.png",
          "sourceUrl": "https://arxiv.org/pdf/2511.07820v4",
          "sourceType": "原论文图截取",
          "width": 1801,
          "height": 597
        },
        {
          "id": "latent",
          "paperTitle": "Learning Athletic Humanoid Tennis Skills from Imperfect Human Motion Data",
          "authors": "Zhikai Zhang、Haofei Lu、Yunrui Lian 等",
          "year": 2026,
          "figure": "Figure 2",
          "page": 4,
          "alt": "LATENT 框架原图：先从不完整人体运动训练动作跟踪器，再用在线蒸馏学习潜在动作空间；高层策略组合潜在技能并修正动作，通过动力学随机化与观测噪声迁移到真实网球机器人。",
          "reading": [
            "先看左上 (a)：当前机器人状态和下一参考姿态进入 Motion Tracker，学会跟随采集到的击球、移动等动作片段。",
            "再看右上 (b)：用 DAgger 把跟踪器蒸馏到带先验的编码器—解码器，得到可组合的潜在动作空间；右腕扰动让身体技能适应球拍姿态调整。",
            "最后看下半图：高层策略读取机器人与球的状态，输出潜在动作和修正动作；冻结的低层解码器负责全身运动。右侧的质量、摩擦、球拍参数随机化和观测噪声用于实机迁移。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "Figure 2 把 LATENT 的训练拆成动作跟踪、潜空间蒸馏、网球任务学习与实机迁移四块。",
          "file": "latent.png",
          "src": "./assets/papers/latent.png",
          "sourceUrl": "https://arxiv.org/pdf/2603.12686v1",
          "sourceType": "原论文图截取",
          "width": 1801,
          "height": 1161
        },
        {
          "id": "adapt",
          "paperTitle": "Towards Professional Tennis Styles for Humanoid Robots with Adaptive Motion Planning and Tracking",
          "authors": "Tao Huang、Ruofei Liu、Xuchen Tang 等",
          "year": 2026,
          "figure": "Figure 3",
          "page": 4,
          "alt": "AdaPT 原图：从网球转播视频重建人体运动并重定向到机器人，训练速度自适应运动跟踪器，再学习高层回球与发球规划，部署时接入机器人定位与球状态感知。",
          "reading": [
            "先看左上 (a)：转播视频经过人体重建、重定向和物理修正，形成带球员、击球类型和时间标签的机器人运动数据。",
            "看上方中间 (b)：低层跟踪器练习不同执行速度，输出关节目标交给 PD 控制器。图中的 Motion Blender 决定参考动作推进多快。",
            "沿下方 (c) 的两条路线读：蓝色为发球，红色为回球。高层规划器结合机器人与球状态调整运动和执行速度；右上 (d) 列出实机使用的定位、动捕及多相机感知接口。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "Figure 3 的主线是视频动作 → 速度自适应跟踪 → 高层规划 → 感知与实机执行。放大后可对照回球与发球两套输入输出。",
          "file": "adapt.png",
          "src": "./assets/papers/adapt.png",
          "sourceUrl": "https://arxiv.org/pdf/2608.20087v1",
          "sourceType": "原论文图截取",
          "width": 2401,
          "height": 1275
        },
        {
          "id": "athlete",
          "paperTitle": "ATHLETE: Learning Reactive Humanoid Tennis via Trajectory-Guided Motion Matching",
          "authors": "Zhihao Tian、Zifan Wang、Enzheng Zhu 等",
          "year": 2026,
          "figure": "Figure 4",
          "page": 4,
          "alt": "ATHLETE 框架原图：轨迹引导运动匹配组合通用移动与视频击球数据，经物理修正训练教师策略，再用在线 DAgger 蒸馏到学生策略，最后以 PPO 优化网球任务并部署。",
          "reading": [
            "先看橙色第 1 块：网球视频中的击球动作与 LAFAN1 的移动片段进入轨迹引导运动匹配；Mimic Policy 进一步把参考运动修正为符合动力学的运动。",
            "看蓝色第 2 块和绿色第 3 块：教师读取参考动作、击球目标、状态与运动相位；学生在自己访问的状态上接收教师动作监督，并学习把来球观测变成意图潜变量。",
            "最后看紫色第 4 块与灰色第 5 块：PPO 用击球与落点奖励继续优化学生，同时保留蒸馏约束；实机部署由动捕系统提供外部状态，并结合机器人本体感知闭环控制。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "Figure 4 把数据合成、教师学习、DAgger 蒸馏和 PPO 微调接成完整链路，右侧同时标明实机感知来源。",
          "file": "athlete.png",
          "src": "./assets/papers/athlete.png",
          "sourceUrl": "https://arxiv.org/pdf/2610.13572v1",
          "sourceType": "原论文图截取",
          "width": 1801,
          "height": 1115
        },
        {
          "id": "dreamerv3",
          "file": "dreamerv3.png",
          "sourceUrl": "https://arxiv.org/pdf/2301.04104v2",
          "paperTitle": "Mastering Diverse Domains through World Models",
          "authors": "Danijar Hafner、Jurgis Pasukonis、Jimmy Ba、Timothy Lillicrap",
          "year": 2023,
          "figure": "Figure 3",
          "page": 3,
          "alt": "DreamerV3 原论文训练机制：左侧由真实观测学习潜在表示、循环状态和重建；右侧从观测起点在潜在空间预测未来，用奖励与价值学习动作策略。",
          "reading": [
            "看左图：编码器 enc 把观测 x 变成潜在表示 z；动作 a 与循环状态 h 一起帮助预测下一个状态。",
            "左图的 dec 负责重建观测，促使潜在状态保留与环境有关的信息。世界模型还学习预测奖励等信号。",
            "看右图：从真实观测得到起点后，在模型内部展开未来。Actor 选择动作，Critic 估计价值，利用预测轨迹改进策略。"
          ],
          "guideIds": [
            "memory-world-handbook",
            "robot-reinforcement"
          ],
          "context": "DreamerV3 原论文的世界模型与 Actor-Critic 训练流程，用于理解在潜在空间中学习行为。",
          "width": 1801,
          "height": 747,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/dreamerv3.png"
        },
        {
          "id": "ppo",
          "file": "ppo.png",
          "sourceUrl": "https://arxiv.org/pdf/1707.06347v2",
          "paperTitle": "Proximal Policy Optimization Algorithms",
          "authors": "John Schulman、Filip Wolski、Prafulla Dhariwal、Alec Radford、Oleg Klimov",
          "year": 2017,
          "figure": "Figure 1",
          "page": 3,
          "alt": "PPO 剪裁目标原图：横轴是新旧策略对同一动作的概率比 r；优势为正时，目标在 r 超过 1+ε 后变平；优势为负时，目标在 r 小于 1−ε 后变平。",
          "reading": [
            "先认横轴 r：它是新策略与旧策略对同一动作的概率比。红点 r=1 表示更新前，两者给出相同概率。",
            "看左图 A>0：这个动作比基准更好，提高它的概率会增加目标；超过 1+ε 后曲线变平，继续提高已没有额外收益。",
            "看右图 A<0：降低这个动作的概率会改善目标；低于 1−ε 后同样变平。两幅图展示的是目标函数怎样减弱过度更新的激励。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "PPO 原论文的单个样本目标曲线，用于理解优势符号与概率比剪裁的关系。",
          "width": 1801,
          "height": 812,
          "sourceType": "原论文图截取",
          "src": "./assets/papers/ppo.png"
        },
        {
          "id": "sac",
          "file": "sac.png",
          "sourceUrl": "https://arxiv.org/pdf/1812.05905v2",
          "paperTitle": "Soft Actor-Critic Algorithms and Applications",
          "authors": "Tuomas Haarnoja 等",
          "year": 2018,
          "version": "arXiv v2，2019 年修订版",
          "figure": "Algorithm 1",
          "page": 8,
          "alt": "SAC 原论文算法流程截图：策略与环境交互，把转移存入回放池；随后从回放数据更新两个 Q 函数、随机策略、温度参数和缓慢变化的目标网络。",
          "reading": [
            "先看 environment step：策略采样动作，环境返回下一状态；把状态、动作、奖励和下一状态存入回放池 D。",
            "再看 gradient step：用回放数据更新两个 Q 函数，再更新策略。策略同时考虑动作价值和熵，学习获得奖励并保留适当的探索。",
            "最后两行调整温度 α，并缓慢更新目标 Q 网络。α 决定熵项的强弱；目标网络为价值学习提供变化更平缓的参照。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "SAC 原论文 Algorithm 1，展示环境采样与离策略学习交替进行的完整训练循环。",
          "width": 1801,
          "height": 973,
          "sourceType": "原论文算法截图",
          "src": "./assets/papers/sac.png"
        },
        {
          "id": "rma",
          "paperTitle": "RMA: Rapid Motor Adaptation for Legged Robots",
          "authors": "Ashish Kumar、Zipeng Fu、Deepak Pathak、Jitendra Malik",
          "year": 2021,
          "figure": "Figure 2",
          "page": 2,
          "alt": "RMA 原图：第一阶段用仿真环境参数训练基础策略，第二阶段让适应模块从状态与动作历史预测环境潜变量；部署时基础策略和适应模块以不同频率运行。",
          "reading": [
            "看上方 Phase 1：仿真器提供质量、摩擦等环境参数，编码成潜变量 z；基础策略结合当前机器人状态、上一动作和 z 学习控制。",
            "看中间 Phase 2：适应模块读取一段状态与动作历史，预测 z。此时基础策略固定，训练目标是让预测的潜变量接近第一阶段编码器给出的目标。",
            "看下方部署图：真实机器人从运动历史估计环境潜变量；适应模块以 10 Hz 更新，基础策略以 100 Hz 输出目标关节位置，再交给 PD 控制器。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "Figure 2 用红色标明各阶段需要训练的模块，把特权信息如何转成真实机器人可用的适应能力讲得很清楚。",
          "file": "rma.png",
          "sourceUrl": "https://arxiv.org/pdf/2107.04034v1",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/rma.png",
          "width": 1801,
          "height": 1175
        },
        {
          "id": "walk-minutes",
          "paperTitle": "Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning",
          "authors": "Nikita Rudin、David Hoeller、Philipp Reist、Marco Hutter",
          "year": 2021,
          "figure": "Figure 3",
          "page": 5,
          "alt": "Learning to Walk in Minutes 的地形课程原图：4000 个并行仿真机器人在 500 次和 1000 次策略更新后，逐渐分布到更困难的地形区域。",
          "reading": [
            "先辨认地形：不同区域包含斜坡、楼梯和障碍物；从靠近镜头的位置向远处走，地形难度逐渐增加。",
            "对比上下两幅：上图对应 500 次策略更新，下图对应 1000 次。随着策略改善，更多机器人进入更高难度区域。",
            "把图连回 PPO 采样：这些机器人共享策略，却在不同地形状态下并行收集经验；课程根据运动表现调整下一次训练的难度。"
          ],
          "guideIds": [
            "robot-reinforcement"
          ],
          "context": "这张图展示并行训练与自动地形课程的实际状态分布。上下两幅是训练过程的两个时刻。",
          "file": "walk-minutes.png",
          "sourceUrl": "https://arxiv.org/pdf/2109.11978v1",
          "sourceType": "原论文图截取",
          "src": "./assets/papers/walk-minutes.png",
          "width": 1801,
          "height": 838
        }
      ],
      "diagrams": [
        {
          "id": "rl-delayed-reward",
          "file": "rl-delayed-reward.svg",
          "guideId": "robot-reinforcement",
          "sectionIndex": 0,
          "title": "奖励在最后出现，也能评价前面两步",
          "caption": "沿蓝色箭头向左读，最后的成功奖励按 0.9 逐步折扣，成为较早动作的回报。",
          "alt": "三步时间轴对应接近、抓取、放置；最后奖励一向前折扣得到零点九和零点八一。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/rl-delayed-reward.svg"
        },
        {
          "id": "rl-offline-online",
          "file": "rl-offline-online.svg",
          "guideId": "robot-reinforcement",
          "sectionIndex": 1,
          "title": "离线反复用已有记录，在线加入新交互",
          "caption": "离线图中的蓝色记录保持固定；在线图把环境执行得到的绿点加入经验，再参与后续更新。",
          "alt": "左侧固定蓝色状态动作点云供参数反复更新，右侧点云加入绿色新经验，形成参数更新、环境交互和数据追加的循环。",
          "width": 840,
          "height": 400,
          "src": "./assets/diagrams/rl-offline-online.svg"
        }
      ],
      "rl": {
        "title": "先用四个问题定位算法",
        "intro": "强化学习算法可以同时拥有多个标签。先问它学习什么，再问是否使用环境模型、如何使用数据、训练时能否继续采样。这四个问题分别描述更新机制、模型使用、策略与数据的关系以及交互设置；把它们交叉起来，才能准确定位 PPO 或 SAC。",
        "axes": [
          {
            "title": "主要学习什么？",
            "items": [
              {
                "label": "Value-based · 价值方法",
                "text": "学习 Q(s,a)，估计在状态 s 选择动作 a 后的长期收益；通过比较动作价值选动作。Q-learning 与 DQN 属于这条路线。"
              },
              {
                "label": "Policy gradient · 策略梯度",
                "text": "直接调整策略 πθ(a|s) 的参数，让带来较高回报的动作更可能出现。REINFORCE 用采样回报估计这个梯度。"
              },
              {
                "label": "Actor-critic · 策略与价值结合",
                "text": "actor 输出动作分布或动作，critic 估计价值，为 actor 提供改进信号。PPO、SAC、TD3 都结合两者；actor-critic 与策略梯度存在重叠。"
              }
            ],
            "example": "PPO：策略梯度 + actor-critic；SAC / TD3：actor-critic。"
          },
          {
            "title": "更新时怎样使用环境模型？",
            "items": [
              {
                "label": "Model-free",
                "text": "直接从转移样本学习价值或策略。PPO 在物理仿真器中采样时，仿真器充当交互环境；PPO 的更新规则仍是 model-free。"
              },
              {
                "label": "Model-based",
                "text": "使用状态转移模型预测行动后果，执行规划或生成想象轨迹。Dreamer 在模型中训练 actor；TD-MPC2 在模型中搜索动作序列。"
              }
            ],
            "example": "物理仿真中的 PPO 仍属于 model-free；Dreamer 使用学到的模型。"
          },
          {
            "title": "采样策略与被更新策略是什么关系？",
            "items": [
              {
                "label": "On-policy",
                "text": "主要使用当前或紧邻旧版本策略采集的新轨迹。PPO 保存采样策略的动作概率，在同一批数据上更新若干轮，再重新采样。"
              },
              {
                "label": "Off-policy",
                "text": "学习目标策略时可以使用其他行为策略产生的经验。SAC、TD3 从回放池抽取历史转移，还可混入示范或人工纠正。"
              }
            ],
            "example": "PPO 用近期轨迹；SAC / TD3 从经验回放抽样。"
          },
          {
            "title": "训练期间能否获得新交互？",
            "items": [
              {
                "label": "Online",
                "text": "学习与交互交替进行，新策略改变后续收集的数据。在线 SAC 同时具有 online 和 off-policy 两个标签。"
              },
              {
                "label": "Offline",
                "text": "训练期间使用固定日志数据。CQL、IQL 专门处理策略改进时超出数据覆盖范围的问题；离线训练结束后也可接在线微调。"
              }
            ],
            "example": "Online / offline 描述能否继续交互，on / off-policy 描述数据与策略的关系。"
          }
        ],
        "overview": {
          "columns": [
            "算法",
            "更新机制 / 模型",
            "数据来源",
            "动作空间",
            "核心变化"
          ],
          "rows": [
            [
              "Q-learning",
              "value-based · model-free",
              "off-policy；探索策略得到转移",
              "有限离散动作",
              "把即时奖励加上下一状态最大动作价值，作为当前 Q 的更新目标。行为策略可继续探索，更新目标采用贪心动作。"
            ],
            [
              "DQN",
              "value-based · model-free",
              "off-policy；在线采集 + 经验回放",
              "离散动作",
              "神经网络近似每个动作的 Q；随机回放降低相邻样本相关性，滞后目标网络减缓回归目标变化。"
            ],
            [
              "REINFORCE",
              "policy gradient · model-free",
              "on-policy；当前策略完整轨迹",
              "离散或连续随机策略",
              "用采样回报乘 log π 的梯度，增加高回报动作的概率；减去与动作无关的基线可降低梯度方差。"
            ],
            [
              "A2C / A3C",
              "actor-critic · model-free",
              "on-policy 路线；多个 worker 的近期轨迹",
              "离散或连续",
              "critic 用多步回报估计优势。A2C 汇总各 worker 后同步更新；A3C 由 worker 异步更新共享参数。"
            ],
            [
              "TRPO",
              "policy gradient，常配 critic · model-free",
              "on-policy；旧策略的新轨迹",
              "离散或连续",
              "最大化策略改进的代理目标，并约束平均 KL 距离；实践使用近似二阶求解与线搜索。"
            ],
            [
              "PPO-Clip",
              "actor-critic / policy gradient · model-free",
              "on-policy；一批新轨迹做多轮小批量更新",
              "离散或连续",
              "通过概率比与优势构造分段裁剪目标，去掉沿有利方向过度改变该样本概率的额外收益。"
            ],
            [
              "DDPG",
              "确定性 actor-critic · model-free",
              "off-policy；经验回放",
              "连续",
              "actor 用可微 Q 的梯度直接调整连续动作；行为采样时加探索噪声，目标网络缓慢更新。"
            ],
            [
              "TD3",
              "确定性 actor-critic · model-free",
              "off-policy；经验回放",
              "连续",
              "使用双 Q 最小值形成目标、延迟 actor 更新、平滑目标动作，减少 actor 利用 critic 虚高峰值的机会。"
            ],
            [
              "SAC",
              "随机 actor-critic · model-free",
              "off-policy；经验回放",
              "原始 SAC 为连续动作",
              "同时优化回报与策略熵；actor 学习动作分布，critic 的 soft Bellman 目标也包含熵，温度可自动调整。"
            ],
            [
              "CQL",
              "保守价值学习，可结合 actor-critic · model-free",
              "offline；固定行为日志",
              "离散或连续",
              "对 critic 加保守正则，压低偏离数据的动作估值，减轻离线分布偏移导致的价值高估。"
            ],
            [
              "IQL",
              "价值学习 + 优势加权策略提取 · model-free",
              "offline；固定行为日志，可继续在线微调",
              "原论文主要研究连续控制",
              "在已记录动作的 Q 上拟合上 expectile 的 V，再用优势加权行为克隆提取策略，避免在 critic 更新中查询新策略生成的动作。"
            ],
            [
              "DreamerV3",
              "世界模型 + actor-critic · model-based",
              "真实回放训练模型；模型想象轨迹训练行为",
              "离散或连续",
              "把观测压缩为潜状态，预测后续状态与奖励；actor 和 critic 在模型想象的未来中学习。"
            ],
            [
              "TD-MPC2",
              "潜空间模型预测控制 · model-based",
              "off-policy 回放学习模型、价值和策略先验",
              "连续",
              "在潜空间优化有限长度动作序列，用末端价值估计更远回报；执行第一个动作后重新规划。"
            ]
          ]
        },
        "tableNote": "表内动作空间针对列出的标准算法。CQL 是可叠加到价值学习或 actor-critic 上的保守正则方法。Dreamer 的模型训练使用真实经验回放，actor 在模型生成的轨迹上学习，因此其数据关系需要分组件描述。",
        "lessons": [
          {
            "id": "ppo",
            "title": "PPO：从一批轨迹到一次策略更新",
            "summary": "PPO 让近期轨迹支持多轮更新，用优势判断方向，用新旧概率比衡量变化，再用裁剪目标抑制单个样本推动的过度更新。",
            "sections": [
              {
                "title": "先理解策略、价值与优势",
                "paragraphs": [
                  "策略 π(a|s) 告诉机器人在状态 s 下怎样选择动作。critic 的 V(s) 估计从这里继续执行能得到多少折扣回报。优势 A 则回答：这次动作的结果，比这个状态的通常表现好多少？",
                  "A 为正，就提高该动作的概率；A 为负，就降低它。PPO 保存采样时的旧概率，再让正在更新的策略重新计算同一动作的概率。两者之比记为 r（公式中写作 ρ）。"
                ]
              },
              {
                "title": "裁剪怎样改变学习信号",
                "paragraphs": [
                  "设 ε=0.2、A=+1。概率比从 1 提高到 1.2，目标随之从 1 提高到 1.2；继续提高到 1.5，目标停在 1.2。平台让这个样本停止推动概率继续上升。",
                  "A=−1 时，方向反过来：把概率比从 1 降到 0.8，目标从 −1 提高到 −0.8；继续降低时目标保持 −0.8。若反而把坏动作的概率提高到 1.5，目标降到 −1.5，仍有梯度要求修正。",
                  "裁剪作用在代理目标上。实际 ρ 可以落在区间之外；平台代表这个样本的裁剪策略项对 ρ 的导数为零。共享网络中的其他样本、价值项和熵项仍可改变参数，因此要结合整批 KL 距离观察策略变化。"
                ],
                "table": {
                  "columns": [
                    "优势 A",
                    "概率比 r",
                    "原始 rA",
                    "裁剪候选",
                    "取两项较小值"
                  ],
                  "rows": [
                    [
                      "+1",
                      "0.5",
                      "0.5",
                      "0.8",
                      "0.5"
                    ],
                    [
                      "+1",
                      "1.0",
                      "1.0",
                      "1.0",
                      "1.0"
                    ],
                    [
                      "+1",
                      "1.5",
                      "1.5",
                      "1.2",
                      "1.2"
                    ],
                    [
                      "-1",
                      "0.5",
                      "-0.5",
                      "-0.8",
                      "-0.8"
                    ],
                    [
                      "-1",
                      "1.0",
                      "-1.0",
                      "-1.0",
                      "-1.0"
                    ],
                    [
                      "-1",
                      "1.5",
                      "-1.5",
                      "-1.2",
                      "-1.5"
                    ]
                  ]
                }
              },
              {
                "title": "把更新写成可检查的量",
                "paragraphs": [
                  "先固定本批优势、旧概率和价值目标，再更新 actor 与 critic。训练时记录平均 KL、裁剪比例、熵、价值误差与实际任务回报：它们分别反映策略移动、裁剪频率、探索、估值与任务表现。"
                ],
                "equations": [
                  {
                    "latex": "\\begin{gathered}\\delta_t=R_t+\\gamma b_t V_{\\mathrm{old}}(s_{t+1})-V_{\\mathrm{old}}(s_t)\\\\\\hat A_t=\\delta_t+\\gamma\\lambda c_t\\hat A_{t+1}\\end{gathered}",
                    "plain": "δt = Rt + γ bt Vold(st+1) − Vold(st)；Ât = δt + γλ ct Ât+1",
                    "terms": [
                      {
                        "symbol": "R_t",
                        "meaning": "一步奖励"
                      },
                      {
                        "symbol": "γ",
                        "meaning": "折扣系数，0 到 1"
                      },
                      {
                        "symbol": "Vold",
                        "meaning": "收集数据时的状态价值估计"
                      },
                      {
                        "symbol": "λ",
                        "meaning": "GAE 衰减系数"
                      },
                      {
                        "symbol": "Â",
                        "meaning": "本批固定的优势估计"
                      },
                      {
                        "symbol": "b_t",
                        "meaning": "价值引导开关：真实终止为 0；时间上限截断仍为 1，并使用重置前的最终观测"
                      },
                      {
                        "symbol": "c_t",
                        "meaning": "优势递推开关：到达 episode 边界或本批采样末端为 0，否则为 1；不跨重置连接优势"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"δt = Rt + γ bt Vold(st+1) − Vold(st)；Ât = δt + γλ ct Ât+1\"><mrow><mtable><mtr><mtd columnalign=\"center\"><msub><mi>δ</mi><mi>t</mi></msub><mo>=</mo><msub><mi>R</mi><mi>t</mi></msub><mo>+</mo><mi>γ</mi><msub><mi>b</mi><mi>t</mi></msub><msub><mi>V</mi><mrow><mrow><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">d</mi></mrow></mrow></msub><mo stretchy=\"false\">(</mo><msub><mi>s</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo stretchy=\"false\">)</mo><mo>−</mo><msub><mi>V</mi><mrow><mrow><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">d</mi></mrow></mrow></msub><mo stretchy=\"false\">(</mo><msub><mi>s</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo></mtd></mtr><mtr><mtd columnalign=\"center\"><msub><mover accent=\"true\"><mi>A</mi><mo>^</mo></mover><mi>t</mi></msub><mo>=</mo><msub><mi>δ</mi><mi>t</mi></msub><mo>+</mo><mi>γ</mi><mi>λ</mi><msub><mi>c</mi><mi>t</mi></msub><msub><mover accent=\"true\"><mi>A</mi><mo>^</mo></mover><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub></mtd></mtr></mtable></mrow></math>",
                    "mathmlSource": "\\begin{gathered}\\delta_t=R_t+\\gamma b_t V_{\\mathrm{old}}(s_{t+1})-V_{\\mathrm{old}}(s_t)\\\\\\hat A_t=\\delta_t+\\gamma\\lambda c_t\\hat A_{t+1}\\end{gathered}"
                  },
                  {
                    "latex": "\\rho_t(\\theta)=\\exp\\!\\left(\\log\\pi_\\theta(a_t\\mid s_t)-\\log\\pi_{\\mathrm{old}}(a_t\\mid s_t)\\right)",
                    "plain": "ρt = exp(log πθ(at|st) − log πold(at|st))",
                    "terms": [
                      {
                        "symbol": "ρ",
                        "meaning": "同一动作的新旧概率比，连续动作对应密度比"
                      },
                      {
                        "symbol": "πθ",
                        "meaning": "正在优化的策略"
                      },
                      {
                        "symbol": "πold",
                        "meaning": "产生这批轨迹的冻结策略"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"ρt = exp(log πθ(at|st) − log πold(at|st))\"><mrow><msub><mi>ρ</mi><mi>t</mi></msub><mo stretchy=\"false\">(</mo><mi>θ</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mi>exp</mi><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><mi>log</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo>∣</mo><msub><mi>s</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>−</mo><mi>log</mi><msub><mi>π</mi><mrow><mrow><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">d</mi></mrow></mrow></msub><mo stretchy=\"false\">(</mo><msub><mi>a</mi><mi>t</mi></msub><mo>∣</mo><msub><mi>s</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow></mrow></math>",
                    "mathmlSource": "\\rho_t(\\theta)=\\exp\\!\\left(\\log\\pi_\\theta(a_t\\mid s_t)-\\log\\pi_{\\mathrm{old}}(a_t\\mid s_t)\\right)"
                  },
                  {
                    "latex": "L^{\\mathrm{clip}}=\\mathbb E_t\\!\\left[\\min\\left(\\rho_t\\hat A_t,\\operatorname{clip}(\\rho_t,1-\\epsilon,1+\\epsilon)\\hat A_t\\right)\\right]",
                    "plain": "Lclip = mean[min(ρÂ, clip(ρ, 1−ε, 1+ε)Â)]",
                    "terms": [
                      {
                        "symbol": "ε",
                        "meaning": "控制平台起点的超参数，如 0.2"
                      },
                      {
                        "symbol": "Lclip",
                        "meaning": "需要最大化的策略代理目标"
                      },
                      {
                        "symbol": "Â",
                        "meaning": "优势，大于零表示高于状态基线"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"Lclip = mean[min(ρÂ, clip(ρ, 1−ε, 1+ε)Â)]\"><mrow><msup><mi>L</mi><mrow><mrow><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">p</mi></mrow></mrow></msup><mo>=</mo><msub><mi mathvariant=\"double-struck\">E</mi><mi>t</mi></msub><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo>min</mo><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">(</mo><msub><mi>ρ</mi><mi>t</mi></msub><msub><mover accent=\"true\"><mi>A</mi><mo>^</mo></mover><mi>t</mi></msub><mo>,</mo><mo>clip</mo><mo stretchy=\"false\">(</mo><msub><mi>ρ</mi><mi>t</mi></msub><mo>,</mo><mn>1</mn><mo>−</mo><mi>ϵ</mi><mo>,</mo><mn>1</mn><mo>+</mo><mi>ϵ</mi><mo stretchy=\"false\">)</mo><msub><mover accent=\"true\"><mi>A</mi><mo>^</mo></mover><mi>t</mi></msub><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">)</mo></mrow><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
                    "mathmlSource": "L^{\\mathrm{clip}}=\\mathbb E_t\\!\\left[\\min\\left(\\rho_t\\hat A_t,\\operatorname{clip}(\\rho_t,1-\\epsilon,1+\\epsilon)\\hat A_t\\right)\\right]"
                  },
                  {
                    "latex": "L=L^{\\mathrm{clip}}-c_v\\mathbb E_t[(V_\\phi(s_t)-\\hat R_t)^2]+c_H\\mathbb E_t[\\mathcal H(\\pi_\\theta(\\cdot\\mid s_t))]",
                    "plain": "L = Lclip − cv mean[(Vφ−R̂)²] + cH mean[H(πθ)]",
                    "terms": [
                      {
                        "symbol": "R̂",
                        "meaning": "固定价值目标，可由未标准化的 GAE 优势加旧价值得到"
                      },
                      {
                        "symbol": "Vφ",
                        "meaning": "训练中的 critic"
                      },
                      {
                        "symbol": "cv",
                        "meaning": "价值误差权重"
                      },
                      {
                        "symbol": "cH",
                        "meaning": "熵奖励权重"
                      },
                      {
                        "symbol": "H(π)",
                        "meaning": "动作分布的熵"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"L = Lclip − cv mean[(Vφ−R̂)²] + cH mean[H(πθ)]\"><mrow><mi>L</mi><mo>=</mo><msup><mi>L</mi><mrow><mrow><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">p</mi></mrow></mrow></msup><mo>−</mo><msub><mi>c</mi><mi>v</mi></msub><msub><mi mathvariant=\"double-struck\">E</mi><mi>t</mi></msub><mo stretchy=\"false\">[</mo><mo stretchy=\"false\">(</mo><msub><mi>V</mi><mi>ϕ</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>s</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo>−</mo><msub><mover accent=\"true\"><mi>R</mi><mo>^</mo></mover><mi>t</mi></msub><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup><mo stretchy=\"false\">]</mo><mo>+</mo><msub><mi>c</mi><mi>H</mi></msub><msub><mi mathvariant=\"double-struck\">E</mi><mi>t</mi></msub><mo stretchy=\"false\">[</mo><mi mathvariant=\"script\">H</mi><mo stretchy=\"false\">(</mo><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo>∣</mo><msub><mi>s</mi><mi>t</mi></msub><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">]</mo></mrow></math>",
                    "mathmlSource": "L=L^{\\mathrm{clip}}-c_v\\mathbb E_t[(V_\\phi(s_t)-\\hat R_t)^2]+c_H\\mathbb E_t[\\mathcal H(\\pi_\\theta(\\cdot\\mid s_t))]"
                  }
                ]
              }
            ],
            "sources": [
              {
                "title": "Schulman et al. · Proximal Policy Optimization Algorithms",
                "url": "https://arxiv.org/pdf/1707.06347",
                "focus": "第 3 节裁剪目标、第 5 节算法与公式 9 的价值／熵项"
              },
              {
                "title": "OpenAI Spinning Up · PPO",
                "url": "https://spinningup.openai.com/en/latest/algorithms/ppo.html",
                "focus": "Key Equations：正负优势的分段式与裁剪后平台"
              },
              {
                "title": "Schulman et al. · Generalized Advantage Estimation",
                "url": "https://arxiv.org/pdf/1506.02438",
                "focus": "第 3 节：折扣 TD 残差和与偏差／方差权衡"
              }
            ],
            "shortTitle": "PPO 六步与裁剪",
            "figureId": "ppo",
            "steps": [
              {
                "title": "1 · 记录旧策略轨迹",
                "input": "N 个环境，每个采集 T 步",
                "text": "冻结 πold，保存观测、实际动作、奖励、终止标记、旧 log 概率和旧价值估计。连续动作使用概率密度；多维动作的联合 log 概率通常由各维相加得到。"
              },
              {
                "title": "2 · 用 GAE 估计优势",
                "input": "奖励、旧价值和后继状态",
                "text": "先计算一步 TD 残差 δ，再从轨迹末端向前递推优势。λ 越小，越依赖 critic 的短期估计；λ 越大，越多保留后续奖励。真实终止的后继价值为零；时间上限或采样截断可用最后观测的价值补足后续回报，优势递推在边界停止。"
              },
              {
                "title": "3 · 计算新旧概率比",
                "input": "同一批状态和已采样动作",
                "text": "新策略重新评估这些动作的 log 概率，减去固定旧值后取指数得到 ρ。ρ=1.2 表示这个动作的概率或密度是采样时的 1.2 倍；优势和旧概率在这批更新中保持固定。"
              },
              {
                "title": "4 · 最大化裁剪目标",
                "input": "ρ、优势 A、阈值 ε",
                "text": "比较 ρA 与 clip(ρ)A，取较小值。正优势鼓励提高概率，超过上界后该项形成平台；负优势鼓励降低概率，低于下界后形成平台。朝错误方向改变概率时，梯度继续给出修正信号。"
              },
              {
                "title": "5 · 拟合价值并保留探索",
                "input": "目标回报与策略分布",
                "text": "critic 回归固定的回报目标，改善下一轮优势估计。熵奖励提高策略分布的多样性，其系数决定探索强度；actor 与 critic 共用网络时，把裁剪项、价值误差和熵项按权重组成一个目标。"
              },
              {
                "title": "6 · 小批量更新后重采样",
                "input": "一批轨迹，划分为多个 minibatch",
                "text": "同一批数据迭代若干轮，再同步旧策略并采集新轨迹。学习率、轮数与 KL 监测共同决定更新幅度；每轮刷新数据，使学习继续围绕当前策略能到达的状态展开。"
              }
            ],
            "lab": "ppo",
            "takeaway": "PPO 的循环：采集新轨迹 → 计算优势 → 多轮裁剪更新 → 换成新策略重新采样。"
          },
          {
            "id": "sac-td3",
            "title": "SAC 与 TD3 怎样复用昂贵的交互",
            "summary": "SAC 和 TD3 把历史交互放进回放池，再让 critic 指导 actor；两者在动作生成、探索和价值目标上各有设计。",
            "sections": [
              {
                "title": "每条经验为什么可以多用几次",
                "paragraphs": [
                  "两者都把一次交互保存为 (s,a,R,s′,终止标记)，更新时从回放池随机抽取。环境告诉学习器“这个动作实际造成了什么”，critic 则用当前目标策略估计后续价值。这样，旧策略或人工操作得到的转移也能参与新策略的价值学习。每条真实经验可以触发多次梯度更新，交互成本高的机械臂任务因此更重视这类复用。"
                ]
              },
              {
                "title": "TD3：让 actor 依赖更稳的 Q 估计",
                "paragraphs": [
                  "TD3 的 actor 输出确定性动作 μ(s)。训练采集数据时额外加探索噪声；计算 critic 目标时，又给目标动作加截断噪声，使价值估计参考附近动作，平滑孤立的虚高峰值。两个 critic 的较小预测进入 Bellman 目标，actor 更新频率低于 critic，让价值先得到更多校正。actor 自身沿 Q 对动作的梯度改进。"
                ],
                "equations": [
                  {
                    "latex": "y_{\\mathrm{TD3}}=R+\\gamma m\\min_{i=1,2}\\bar Q_i(s',\\tilde a'),\\quad \\tilde a'=\\operatorname{clip}(\\bar\\mu(s')+\\operatorname{clip}(\\eta,-c,c),a_{\\min},a_{\\max})",
                    "plain": "TD3：y = R + γm min(Q̄1(s′,ã′), Q̄2(s′,ã′))；ã′ 为加平滑噪声后裁到动作范围的目标动作",
                    "terms": [
                      {
                        "symbol": "m",
                        "meaning": "非终止转移为 1，终止转移为 0"
                      },
                      {
                        "symbol": "Q̄",
                        "meaning": "缓慢更新的目标 critic"
                      },
                      {
                        "symbol": "μ̄",
                        "meaning": "目标 actor"
                      },
                      {
                        "symbol": "η",
                        "meaning": "高斯平滑噪声"
                      },
                      {
                        "symbol": "c",
                        "meaning": "平滑噪声的幅值上限"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"TD3：y = R + γm min(Q̄1(s′,ã′), Q̄2(s′,ã′))；ã′ 为加平滑噪声后裁到动作范围的目标动作\"><mrow><msub><mi>y</mi><mrow><mrow><mi mathvariant=\"normal\">T</mi><mi mathvariant=\"normal\">D</mi><mn>3</mn></mrow></mrow></msub><mo>=</mo><mi>R</mi><mo>+</mo><mi>γ</mi><mi>m</mi><msub><mo>min</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn><mo>,</mo><mn>2</mn></mrow></msub><msub><mover><mi>Q</mi><mo stretchy=\"true\">¯</mo></mover><mi>i</mi></msub><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo>,</mo><msup><mover><mi>a</mi><mo stretchy=\"false\">~</mo></mover><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo>,</mo><mspace width=\"1em\" /><msup><mover><mi>a</mi><mo stretchy=\"false\">~</mo></mover><mi>′</mi></msup><mo>=</mo><mo>clip</mo><mo stretchy=\"false\">(</mo><mover><mi>μ</mi><mo stretchy=\"true\">¯</mo></mover><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo>+</mo><mo>clip</mo><mo stretchy=\"false\">(</mo><mi>η</mi><mo>,</mo><mo>−</mo><mi>c</mi><mo>,</mo><mi>c</mi><mo stretchy=\"false\">)</mo><mo>,</mo><msub><mi>a</mi><mrow><mo>min</mo></mrow></msub><mo>,</mo><msub><mi>a</mi><mrow><mo>max</mo></mrow></msub><mo stretchy=\"false\">)</mo></mrow></math>",
                    "mathmlSource": "y_{\\mathrm{TD3}}=R+\\gamma m\\min_{i=1,2}\\bar Q_i(s',\\tilde a'),\\quad \\tilde a'=\\operatorname{clip}(\\bar\\mu(s')+\\operatorname{clip}(\\eta,-c,c),a_{\\min},a_{\\max})"
                  }
                ]
              },
              {
                "title": "SAC：把探索写进优化目标",
                "paragraphs": [
                  "SAC 的 actor 学习一个可采样的动作分布，常用高斯加 tanh 压到动作范围。它同时追求高 Q 与高熵，探索由策略分布参与优化；critic 的后续价值也包含熵项。温度 α 控制两者权衡，自动温度版本按目标熵调整 α。TD3 的目标动作噪声承担平滑作用，SAC 的熵则直接改变策略和价值学习的目标。"
                ],
                "equations": [
                  {
                    "latex": "y_{\\mathrm{SAC}}=R+\\gamma m\\left[\\min_{i=1,2}\\bar Q_i(s',a')-\\alpha\\log\\pi_\\theta(a'\\mid s')\\right],\\quad a'\\sim\\pi_\\theta(\\cdot\\mid s')",
                    "plain": "SAC：y = R + γm[min Q̄(s′,a′) − α log πθ(a′|s′)]，a′ 从当前策略采样",
                    "terms": [
                      {
                        "symbol": "α",
                        "meaning": "熵温度，决定熵相对回报的权重"
                      },
                      {
                        "symbol": "a′",
                        "meaning": "从当前策略分布采样的下一动作"
                      },
                      {
                        "symbol": "y",
                        "meaning": "critic 回归的目标值"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"SAC：y = R + γm[min Q̄(s′,a′) − α log πθ(a′|s′)]，a′ 从当前策略采样\"><mrow><msub><mi>y</mi><mrow><mrow><mi mathvariant=\"normal\">S</mi><mi mathvariant=\"normal\">A</mi><mi mathvariant=\"normal\">C</mi></mrow></mrow></msub><mo>=</mo><mi>R</mi><mo>+</mo><mi>γ</mi><mi>m</mi><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><msub><mo>min</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn><mo>,</mo><mn>2</mn></mrow></msub><msub><mover><mi>Q</mi><mo stretchy=\"true\">¯</mo></mover><mi>i</mi></msub><mo stretchy=\"false\">(</mo><msup><mi>s</mi><mi>′</mi></msup><mo>,</mo><msup><mi>a</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo>−</mo><mi>α</mi><mi>log</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><msup><mi>a</mi><mi>′</mi></msup><mo>∣</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow><mo>,</mo><mspace width=\"1em\" /><msup><mi>a</mi><mi>′</mi></msup><mi>~</mi><msub><mi>π</mi><mi>θ</mi></msub><mo stretchy=\"false\">(</mo><mo>·</mo><mo>∣</mo><msup><mi>s</mi><mi>′</mi></msup><mo stretchy=\"false\">)</mo></mrow></math>",
                    "mathmlSource": "y_{\\mathrm{SAC}}=R+\\gamma m\\left[\\min_{i=1,2}\\bar Q_i(s',a')-\\alpha\\log\\pi_\\theta(a'\\mid s')\\right],\\quad a'\\sim\\pi_\\theta(\\cdot\\mid s')"
                  }
                ]
              },
              {
                "title": "对照三处真正不同的机制",
                "paragraphs": [
                  "回放使样本利用更充分，也让 critic 的估值质量更关键：actor 会寻找 Q 高的动作，价值误差可能因此被放大。双 Q、目标网络和适当更新频率帮助稳定学习。若回放池完全固定，策略探索到数据外动作后无法获得新反馈，就进入离线 RL 的核心问题，需要 CQL、IQL 等机制进一步处理。"
                ],
                "table": {
                  "headers": [
                    "机制",
                    "TD3",
                    "SAC"
                  ],
                  "rows": [
                    [
                      "actor",
                      "确定性动作 μ(s)",
                      "可采样的动作分布 π(a|s)"
                    ],
                    [
                      "探索",
                      "采集时给动作加噪声",
                      "优化策略熵并从分布采样"
                    ],
                    [
                      "critic 目标",
                      "双目标 Q 的最小值 + 目标动作平滑",
                      "双目标 Q 的最小值 − α log π"
                    ],
                    [
                      "actor 目标",
                      "提高 Q(s,μ(s))",
                      "提高 Q − α log π 的期望"
                    ],
                    [
                      "更新节奏",
                      "延迟 actor 与目标网络更新",
                      "交替更新 critic、actor，自动版本还更新 α"
                    ]
                  ]
                }
              }
            ],
            "sources": [
              {
                "title": "Lillicrap et al. · Continuous control with deep reinforcement learning",
                "url": "https://arxiv.org/abs/1509.02971",
                "focus": "确定性 actor、Q critic 与回放"
              },
              {
                "title": "Fujimoto et al. · Addressing Function Approximation Error in Actor-Critic Methods",
                "url": "https://arxiv.org/abs/1802.09477",
                "focus": "双 Q、延迟策略更新、目标动作平滑"
              },
              {
                "title": "OpenAI Spinning Up · TD3",
                "url": "https://spinningup.openai.com/en/latest/algorithms/td3.html",
                "focus": "Key Equations 与三项修正的具体更新式"
              },
              {
                "title": "Haarnoja et al. · Soft Actor-Critic Algorithms and Applications",
                "url": "https://arxiv.org/html/1812.05905v2",
                "focus": "第 4–5 节：soft Bellman、随机 actor 与自动温度调整"
              },
              {
                "title": "Kumar et al. · Conservative Q-Learning",
                "url": "https://arxiv.org/abs/2006.04779",
                "focus": "离线数据分布偏移与保守 Q 正则项"
              },
              {
                "title": "Kostrikov et al. · Implicit Q-Learning",
                "url": "https://arxiv.org/abs/2110.06169",
                "focus": "上 expectile 价值拟合与优势加权行为克隆"
              }
            ],
            "shortTitle": "SAC 与 TD3",
            "figureId": "sac",
            "takeaway": "TD3 用确定性 actor、双 Q 和目标平滑；SAC 用随机 actor，并把熵同时写入策略与价值目标。"
          },
          {
            "id": "offline-model",
            "title": "离线数据与世界模型：另外两条路线",
            "summary": "固定数据如何支持策略改进？学到环境模型后，怎样利用预测的未来？CQL、IQL、DreamerV3 与 TD-MPC2 分别给出不同机制。",
            "sections": [
              {
                "title": "CQL：压低数据覆盖之外的虚高估值",
                "paragraphs": [
                  "离线训练只拿到一批固定的状态、动作与结果。actor 如果找到一个数据中很少出现、却被 Q 网络误判为高分的动作，就无法立刻通过新交互纠正。CQL 在 Bellman 拟合之外加入保守正则，抑制这类虚高估值，同时保留数据动作的相对优势。"
                ]
              },
              {
                "title": "IQL：先从数据中找好动作，再提取策略",
                "paragraphs": [
                  "IQL 用数据里已有动作的 Q 值拟合 V。它采用偏向较高值的 expectile 回归，可以理解为给高于当前估计的样本更大权重，再用后继 V 构造 Q 的更新目标。最后按 Q−V 得到的优势加权模仿数据动作：更好的动作获得更大训练权重。"
                ]
              },
              {
                "title": "DreamerV3：在想象轨迹中训练行为",
                "paragraphs": [
                  "真实观测先压缩为潜状态，世界模型学习预测后续潜状态、奖励和是否继续。actor 在这个模型里尝试动作，critic 估计想象轨迹的回报。数据流由两层循环组成：真实经验训练模型，模型生成的未来训练行为。"
                ]
              },
              {
                "title": "TD-MPC2：每一步都重新规划",
                "paragraphs": [
                  "TD-MPC2 在潜空间比较多条有限长度的动作序列，用预测奖励加末端价值估计总收益；策略先验帮助提出候选动作。执行所选序列的第一个动作后，再读取真实观测并重新规划。这样，模型的多步预测直接参与当前动作选择。"
                ]
              }
            ],
            "sources": [
              {
                "title": "Kumar et al. · Conservative Q-Learning",
                "url": "https://arxiv.org/abs/2006.04779",
                "focus": "离线数据分布偏移与保守 Q 正则项"
              },
              {
                "title": "Kostrikov et al. · Implicit Q-Learning",
                "url": "https://arxiv.org/abs/2110.06169",
                "focus": "上 expectile 价值拟合与优势加权行为克隆"
              },
              {
                "title": "Hafner et al. · DreamerV3",
                "url": "https://arxiv.org/abs/2301.04104",
                "focus": "从经验学习世界模型，在想象轨迹中改进策略"
              },
              {
                "title": "Hansen et al. · TD-MPC2",
                "url": "https://arxiv.org/html/2310.16828v2",
                "focus": "第 3 节：潜空间轨迹优化、策略先验与终端价值"
              }
            ],
            "shortTitle": "离线 RL 与世界模型",
            "takeaway": "CQL / IQL 处理固定数据下的策略改进；Dreamer / TD-MPC2 利用预测模型学习或选择行动。"
          },
          {
            "id": "robot-language",
            "title": "机器人 PPO 与大模型 PPO、GRPO 怎样对应",
            "summary": "相同的策略优化框架，可以用于物理动作或文字 token。读懂它们，要看状态、动作、奖励和优势估计。",
            "sections": [
              {
                "title": "并行仿真为什么常用 PPO",
                "paragraphs": [
                  "机器人并行仿真能同时运行许多环境副本。每个副本持有不同初始姿态、地形或随机物理参数，共享一个策略网络。以示意配置 N=1024、T=24 为例，一轮得到 24576 条转移；PPO 计算整批优势后更新，再让所有环境使用新策略采样。批量推理和大量新数据与 PPO 的更新方式相匹配。",
                  "机器人 actor 通常输出关节位置目标、速度或力矩分布，动作经过控制接口推动物理系统。奖励可以组合速度跟踪、姿态稳定、能耗和任务成功；critic 估计这些奖励的未来总和。真实部署前还要把观测、动作尺度、控制周期与训练设置对齐，这些接口直接决定学到的动作如何作用于机体。"
                ]
              },
              {
                "title": "语言模型 PPO 中，旧策略与参考模型各做什么",
                "paragraphs": [
                  "语言模型中，状态变成提示词和已生成前缀，动作变成下一个 token。InstructGPT 用奖励模型评价回答，再用 PPO 调整生成概率；价值函数估计后续收益，SFT 参考模型提供 KL 正则。采样用的旧策略负责概率比，参考模型负责保持行为偏好，两者承担不同角色。"
                ]
              },
              {
                "title": "GRPO 怎样用一组回答构造优势",
                "paragraphs": [
                  "DeepSeekMath 的 GRPO 对同一问题采样一组答案，用组内奖励均值和标准差构造相对优势，再优化带裁剪和参考 KL 的目标。结果监督版本把同一答案的相对优势分给其中各 token，由组内比较替代独立价值网络。因此读到 PPO 或 GRPO 时，还要同时看动作、奖励和优势估计方式，才能理解它在具体系统中的作用。",
                  "同一组奖励全部相等时，标准差为零；实现通过稳定项和相应的零优势处理避免除零，这组结果也就无法提供奖励排序信号。"
                ],
                "table": {
                  "headers": [
                    "组成",
                    "机器人 PPO",
                    "语言模型 PPO",
                    "DeepSeekMath GRPO"
                  ],
                  "rows": [
                    [
                      "状态",
                      "传感器观测与机体状态",
                      "提示词 + 已生成前缀",
                      "提示词 + 已生成前缀"
                    ],
                    [
                      "动作",
                      "连续控制量或离散技能",
                      "下一个 token",
                      "下一个 token"
                    ],
                    [
                      "优势来源",
                      "critic + 奖励序列，可用 GAE",
                      "critic + 回答奖励与 KL shaping",
                      "同一问题的组内奖励比较"
                    ],
                    [
                      "额外比较对象",
                      "新策略与采样旧策略",
                      "另有用于 KL 的参考模型",
                      "另有用于 KL 的参考模型"
                    ]
                  ]
                },
                "equations": [
                  {
                    "latex": "\\hat A_{i,t}=\\frac{R_i-\\operatorname{mean}(R_1,\\ldots,R_G)}{\\operatorname{std}(R_1,\\ldots,R_G)}",
                    "plain": "结果监督 GRPO：Âi,t = (Ri − 组内均值) / 组内标准差",
                    "terms": [
                      {
                        "symbol": "R_i",
                        "meaning": "同一问题下第 i 个完整答案的奖励"
                      },
                      {
                        "symbol": "G",
                        "meaning": "该问题采样的答案数量"
                      },
                      {
                        "symbol": "Â",
                        "meaning": "分给第 i 个答案中各 token 的相对优势；实现需处理组内奖励全相等的情形"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"结果监督 GRPO：Âi,t = (Ri − 组内均值) / 组内标准差\"><mrow><msub><mover accent=\"true\"><mi>A</mi><mo>^</mo></mover><mrow><mi>i</mi><mo>,</mo><mi>t</mi></mrow></msub><mo>=</mo><mfrac><mrow><msub><mi>R</mi><mi>i</mi></msub><mo>−</mo><mo>mean</mo><mo stretchy=\"false\">(</mo><msub><mi>R</mi><mn>1</mn></msub><mo>,</mo><mi>…</mi><mo>,</mo><msub><mi>R</mi><mi>G</mi></msub><mo stretchy=\"false\">)</mo></mrow><mrow><mo>std</mo><mo stretchy=\"false\">(</mo><msub><mi>R</mi><mn>1</mn></msub><mo>,</mo><mi>…</mi><mo>,</mo><msub><mi>R</mi><mi>G</mi></msub><mo stretchy=\"false\">)</mo></mrow></mfrac></mrow></math>",
                    "mathmlSource": "\\hat A_{i,t}=\\frac{R_i-\\operatorname{mean}(R_1,\\ldots,R_G)}{\\operatorname{std}(R_1,\\ldots,R_G)}"
                  }
                ]
              }
            ],
            "sources": [
              {
                "title": "Schulman et al. · Proximal Policy Optimization Algorithms",
                "url": "https://arxiv.org/pdf/1707.06347",
                "focus": "第 3 节裁剪目标、第 5 节算法与公式 9 的价值／熵项"
              },
              {
                "title": "RSL-RL 官方仓库",
                "url": "https://github.com/leggedrobotics/rsl_rl",
                "focus": "面向机器人、在 GPU 上运行的 PPO 训练实现"
              },
              {
                "title": "Ouyang et al. · InstructGPT",
                "url": "https://arxiv.org/html/2203.02155v1",
                "focus": "第 3.5 节与附录 C.4：PPO、奖励模型、价值函数、SFT 参考模型"
              },
              {
                "title": "Shao et al. · DeepSeekMath",
                "url": "https://arxiv.org/html/2402.03300v3",
                "focus": "第 4.1 节、图 4、公式 3：GRPO 与组内相对优势"
              }
            ],
            "shortTitle": "机器人 PPO / GRPO"
          },
          {
            "id": "rlt",
            "title": "RLT：在 VLA 之上学习更精确的动作",
            "summary": "2026 年的 RL Token 工作，把视觉语言模型的表征与在线离策略学习连接起来。",
            "sections": [
              {
                "title": "把大模型表示变成小策略的输入",
                "paragraphs": [
                  "RLT 先给 VLA 增加一个可读出的紧凑 RL token：编码器把内部视觉语言表示压缩，解码器通过重建原表示训练这个接口。随后冻结 VLA 和 token 编码器，让小 actor 与 critic 在真实机器人新收集的数据上更新。VLA 提供感知表征和参考动作块，在线 RL 专注改善任务中需要精确控制的部分。"
                ]
              },
              {
                "title": "双 Q 与参考动作怎样一起指导更新",
                "paragraphs": [
                  "原论文 IV-B 明确说明 critic 的实现参考 TD3；附录 B 进一步写明使用两个 Q，取较小者构造目标。actor 输出固定小方差的高斯动作块，输入包含 RL token、本体状态和 VLA 参考动作。其损失由 −Q 与到参考动作的平方距离组成：critic 鼓励更高收益，距离项把更新集中在已有技能附近。"
                ],
                "equations": [
                  {
                    "latex": "\\mathcal L_{\\pi}=\\mathbb E\\!\\left[-Q_\\psi(x,a_{1:C})+\\beta\\lVert a_{1:C}-\\tilde a_{1:C}\\rVert_2^2\\right]",
                    "plain": "RLT actor：Lπ = E[−Qψ(x,a1:C) + β‖a1:C−ã1:C‖²]",
                    "terms": [
                      {
                        "symbol": "x",
                        "meaning": "RL token 与本体状态"
                      },
                      {
                        "symbol": "a1:C",
                        "meaning": "actor 采样的动作块"
                      },
                      {
                        "symbol": "ã1:C",
                        "meaning": "VLA 生成、作为 actor 输入的参考动作块"
                      },
                      {
                        "symbol": "β",
                        "meaning": "偏离参考动作的惩罚权重"
                      },
                      {
                        "symbol": "Qψ",
                        "meaning": "预测整个动作块后续收益的 critic"
                      }
                    ],
                    "mathml": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\" alttext=\"RLT actor：Lπ = E[−Qψ(x,a1:C) + β‖a1:C−ã1:C‖²]\"><mrow><msub><mi mathvariant=\"script\">L</mi><mrow><mi>π</mi></mrow></msub><mo>=</mo><mi mathvariant=\"double-struck\">E</mi><mspace width=\"negativethinmathspace\" /><mrow><mo stretchy=\"true\" fence=\"true\" form=\"prefix\">[</mo><mo>−</mo><msub><mi>Q</mi><mi>ψ</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo>,</mo><msub><mi>a</mi><mrow><mn>1</mn><mi>:</mi><mi>C</mi></mrow></msub><mo stretchy=\"false\">)</mo><mo>+</mo><mi>β</mi><mo>‖</mo><msub><mi>a</mi><mrow><mn>1</mn><mi>:</mi><mi>C</mi></mrow></msub><mo>−</mo><msub><mover><mi>a</mi><mo stretchy=\"false\">~</mo></mover><mrow><mn>1</mn><mi>:</mi><mi>C</mi></mrow></msub><msubsup><mo>‖</mo><mn>2</mn><mn>2</mn></msubsup><mo stretchy=\"true\" fence=\"true\" form=\"postfix\">]</mo></mrow></mrow></math>",
                    "mathmlSource": "\\mathcal L_{\\pi}=\\mathbb E\\!\\left[-Q_\\psi(x,a_{1:C})+\\beta\\lVert a_{1:C}-\\tilde a_{1:C}\\rVert_2^2\\right]"
                  }
                ]
              },
              {
                "title": "动作块怎样进入在线回放",
                "paragraphs": [
                  "论文实验采用长度 C=10 的 RL 动作块，在 50 Hz 控制下覆盖 0.2 秒。回放池汇集 VLA、在线策略和可选人工干预产生的转移；块级 TD 目标把块内奖励相加，再接上 γ 的 C 次方加权的后继价值。训练时以 50% 概率遮掉 actor 输入中的参考动作，保持独立生成动作的能力。"
                ]
              }
            ],
            "sources": [
              {
                "title": "Xu et al. · RL Token: Bootstrapping Online RL with VLA Models",
                "url": "https://arxiv.org/html/2604.23073v1",
                "focus": "IV-B 公式 3–5、附录 B：TD3 双 Q、固定方差 actor、参考动作正则"
              },
              {
                "title": "Physical Intelligence · Precise Manipulation with Efficient Online RL",
                "url": "https://www.pi.website/research/rlt",
                "focus": "RL token 的结构、冻结骨干与在线动作块改进"
              }
            ],
            "shortTitle": "RLT 与 VLA",
            "takeaway": "方法定位：冻结 VLA 表征 + 在线 off-policy actor-critic；TD3 式双 Q、参考动作条件化与动作距离正则共同指导学习。"
          }
        ],
        "current": {
          "title": "PPO 在当前机器人训练工具中的位置 · 核对于 2026-10-14",
          "paragraphs": [
            "Isaac Lab 负责提供物理场景、观测、动作接口、奖励和并行环境；训练算法由接入的 RL 库实现。当前官方对照表列出 RSL-RL、RL-Games、SKRL 与 Stable-Baselines3。RSL-RL 一栏列出 PPO 与 Distillation；RL-Games 一栏列出 PPO、SAC、A2C。这说明同一套机器人仿真接口可以承载多种学习算法。",
            "官方示例把 Franka reaching 和 ANYmal locomotion 接到 RSL-RL 训练脚本，PPO 因而是理解这条机器人训练路径的核心内容。RSL-RL 的设计强调在 GPU 上运行学习流程，环境批量产生观测张量，策略批量返回动作，采样与训练形成循环。算法名称、任务配置和策略网络结构需要一起阅读。",
            "选择 PPO 时，重点考虑新轨迹是否容易批量获得、奖励能否有效区分动作以及仿真接口是否稳定。选择带回放的 SAC 或 TD3 时，则更强调每次交互的重复利用。先明确数据获取和控制接口，再比较算法，更容易解释为什么仿真运动控制与真实接触操作可能采用不同方案。"
          ],
          "sources": [
            {
              "title": "Isaac Lab · Reinforcement Learning Library Comparison",
              "url": "https://isaac-sim.github.io/IsaacLab/main/source/overview/reinforcement-learning/rl_frameworks.html",
              "focus": "Feature Comparison：RSL-RL、RL-Games、SKRL、SB3"
            },
            {
              "title": "Isaac Lab · Reinforcement Learning Scripts",
              "url": "https://isaac-sim.github.io/IsaacLab/main/source/overview/reinforcement-learning/rl_existing_scripts.html",
              "focus": "Franka reach 与 ANYmal locomotion 官方训练入口"
            },
            {
              "title": "RSL-RL 官方仓库",
              "url": "https://github.com/leggedrobotics/rsl_rl",
              "focus": "面向机器人、在 GPU 上运行的 PPO 训练实现"
            }
          ]
        }
      },
      "readings": {
        "title": "从身体适配到通用动作，再到按时击球",
        "intro": "近期重点：SONIC 的通用跟踪器、LATENT 的潜在技能、AdaPT 的速度适配、ATHLETE 的反应式接球。随后用 RMA 和 Walk in Minutes 回看状态估计与并行训练基础。每篇沿观测、动作表示、训练目标和实机反馈展开。",
        "overview": {
          "columns": [
            "论文",
            "要解决的问题",
            "方法变化"
          ],
          "rows": [
            [
              "SONIC",
              "海量人体动作怎样变成可供遥操作和 VLA 共用的全身控制能力？",
              "统一动作 token 对接机器人、人体与混合输入；PPO 跟踪器把运动意图接到身体反馈。"
            ],
            [
              "LATENT",
              "银河通用与清华怎样让 G1 把动作片段组合成连续接球？",
              "用潜在技能组织身体协调，再以 PPO 选择技能并修正手腕。"
            ],
            [
              "AdaPT",
              "怎样让从视频学来的挥拍动作，跟上真实来球的时间？",
              "在规划与追踪之间增加速度适配，同时调整动作内容和推进节奏。"
            ],
            [
              "ATHLETE",
              "普通跑动和挥拍片段，怎样变成会响应来球的全身策略？",
              "动作匹配扩展参考，再经时间自适应教师、DAgger 与 PPO 转成反应式控制。"
            ],
            [
              "RMA · Rapid Motor Adaptation",
              "负载和地面变化时，机器人怎样从身体反馈迅速调整步态？",
              "PPO 学会利用环境表示；历史适配模块从最近 0.5 秒动作后果中估计该表示。"
            ],
            [
              "Learning to Walk in Minutes",
              "怎样把机器人 PPO 的训练时间压到分钟，同时保持策略质量？",
              "全 GPU 物理与学习管线，结合批量/轨迹长度设计、超时 bootstrap 和自动地形难度。"
            ]
          ]
        },
        "lessons": [
          {
            "id": "sonic",
            "title": "SONIC：把海量人体动作变成通用全身控制器",
            "kicker": "2025.11 首稿 · 2026.08 v4 · 通用运动跟踪与动作 token",
            "figureId": "sonic",
            "summary": "SONIC 把人体动作、机器人参考轨迹和遥操作目标接到同一个控制器。读懂它，要沿着“目标动作→共享表示→身体反馈→关节目标”追踪数据，再看规划器和 VLA 分别接在哪里。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "运动参考",
                  "机器人轨迹、人体三维关节点，或头/双手关键点与下肢轨迹的混合输入"
                ],
                [
                  "身体反馈",
                  "关节角、关节速度、机身角速度、重力方向和上一动作；论文 v4 拼接最近 10 步"
                ],
                [
                  "共享表示",
                  "动作编码后经有限标量量化 FSQ，形成 64 维运动 token 表示"
                ],
                [
                  "控制输出",
                  "G1 的 29 个目标关节角，由关节 PD 控制器执行"
                ],
                [
                  "规划接口",
                  "速度、移动方向、朝向、姿态模式→一小段全身参考轨迹"
                ],
                [
                  "VLA 接口",
                  "运动 token 64 维 + 双手关节 14 维；token 可直接交给控制解码器"
                ],
                [
                  "版本脉络",
                  "2025-11-11 首稿；2026-08-13 v4；Science Robotics 11(117), 2026"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "选择动作入口",
                "input": "手柄目标、人体动作或 VR 关键点",
                "output": "规划器/动作接口给出运动参考"
              },
              {
                "label": "编码运动意图",
                "input": "机器人、人体或混合格式的参考",
                "output": "对应编码器→FSQ→共享 token"
              },
              {
                "label": "结合身体反馈",
                "input": "运动 token + 最近本体状态与动作",
                "output": "控制解码器以 50 Hz 生成关节目标"
              },
              {
                "label": "执行并反馈",
                "input": "29 个目标角与最新关节状态",
                "output": "PD 执行；状态回到下一控制周期"
              }
            ],
            "sections": [
              {
                "title": "学习对象是整段运动的跟踪能力",
                "paragraphs": [
                  "走路、蹲下、挥拳都有逐帧的身体姿态。SONIC 把这些姿态作为统一的参考信号：仿真机器人做出动作后，比较身体各部位的实际运动与参考，再学习怎样减小偏差。读者可以把跟踪器理解为“给定接下来想怎样动，持续调整身体去实现它”。",
                  "数据准备先把人类动作重定向到 G1 的身体结构，再筛选可执行片段。v4 记录约 700 小时源动作，经处理形成 611 小时、超过 1 亿帧训练数据。规模实验把网络从 120 万增至 4200 万参数，并分别改变数据和算力，观察未见动作上的跟踪效果。"
                ]
              },
              {
                "title": "三种动作格式，为什么能共用一个控制器",
                "paragraphs": [
                  "机器人参考包含关节轨迹；人体输入包含三维关节点；三点遥操作提供头和双手目标，下肢参考由规划器补全。它们各有一个编码器，输出进入同一 FSQ 量化空间。FSQ 把每个表示维度压到有限的离散取值，形成统一的动作 token。",
                  "控制解码器同时读取 token 和身体反馈。token 描述想完成的运动，关节速度、重力方向等反馈描述身体当前处境。因此，同一运动意图可以随身体倾斜和运动误差产生不同的关节目标。训练中的另一个解码器还会从 token 重建参考动作，让这个表示保留动作的结构与时序信息。"
                ]
              },
              {
                "title": "PPO 在这里怎样学习，动作先验怎样留下来",
                "paragraphs": [
                  "每轮训练先让大量仿真机器人按当前策略执行，记录动作、奖励和状态；随后计算 GAE 优势，用 PPO 更新策略与价值网络。跟踪奖励鼓励身体姿态和速度接近参考，平滑项约束突变。人体动作由此提供贯穿整段轨迹的学习信号。",
                  "同一段运动还能同时提供机器人、人体和混合格式的训练样本。重建损失要求各路 token 还原出相应机器人运动；表示对齐损失让同一运动的编码靠近；循环一致性检查翻译回来是否保留原意。PPO 学物理执行，这些辅助目标组织共享表示，两者联合训练。"
                ]
              },
              {
                "title": "规划器把“向左走”补成可跟踪的全身动作",
                "paragraphs": [
                  "手柄给出的速度和方向没有直接说明膝盖该弯多少。规划器接收近期 4 帧姿态、移动方向、朝向、速度和模式，生成接下来一段全身姿态序列，再把序列交给跟踪器。官方 ONNX 接口的每帧输出包含根部位置、根部四元数和 29 个关节角。",
                  "理解这里可以分两步：先在运动空间里补出连贯的参考，再用身体反馈把参考执行出来。部署文档把规划更新和控制推理解耦；前者更新短期目标，后者持续追踪。观察日志时，把规划轨迹、当前参考、实测姿态放到同一时间轴，便能看出偏差从哪一层开始。关节轨迹负责描述动作形状，实时反馈负责修正实际执行。"
                ]
              },
              {
                "title": "VLA 怎样使用这套运动能力",
                "paragraphs": [
                  "论文 v4 的 VLA 路径直接预测 SONIC 运动 token，并附带双手关节命令。当前官方工作流用遥操作采集相机图像、机器人状态和 token 动作，再微调 GR00T N1.7。部署时，VLA 给出动作片段，SONIC 以 50 Hz 结合本体反馈解码，持续控制全身。",
                  "三点遥操作的路线是“头手目标＋规划下肢→混合编码器”；VLA 的路线是“视觉任务输入→token→控制解码器”。这两个入口共享身体控制能力。读架构图时先标出自己跟随的入口，沿着 token 找到关节输出，再沿本体反馈箭头返回，就能完整理解闭环。"
                ]
              }
            ],
            "takeaway": "SONIC 的可复用能力集中在“运动 token＋本体反馈→关节目标”这一层。规划器把目标展开成动作参考，VLA 则可以直接预测这一层接受的运动表示。",
            "sources": [
              {
                "title": "SONIC · 论文 v4",
                "url": "https://arxiv.org/html/2511.07820v4",
                "focus": "§3.1 数据；§3.2 联合训练；Figure 6 架构；Figure S1 部署闭环"
              },
              {
                "title": "SONIC · 作者项目页",
                "url": "https://nvlabs.github.io/GEAR-SONIC/",
                "focus": "规模实验、实机运动与 VLA 全身操作展示"
              },
              {
                "title": "官方训练代码结构",
                "url": "https://nvlabs.github.io/GR00T-WholeBodyControl/references/training_code.html",
                "focus": "PPO 采样/更新循环，UniversalTokenModule，训练与部署的解码器分工"
              },
              {
                "title": "官方观测接口",
                "url": "https://nvlabs.github.io/GR00T-WholeBodyControl/references/observation_config.html",
                "focus": "参考与本体观测分组、token 注入与未来帧采样"
              },
              {
                "title": "官方规划器接口",
                "url": "https://nvlabs.github.io/GR00T-WholeBodyControl/references/planner_onnx.html",
                "focus": "4 帧上下文，速度/方向输入，完整姿态序列输出"
              },
              {
                "title": "官方部署与日志",
                "url": "https://nvlabs.github.io/GR00T-WholeBodyControl/references/deployment_code.html",
                "focus": "控制数据流，以及规划、目标、实测动作的同步观察"
              },
              {
                "title": "官方 VLA 工作流",
                "url": "https://nvlabs.github.io/GR00T-WholeBodyControl/tutorials/vla_workflow.html",
                "focus": "遥操作数据→GR00T N1.7 微调→64 维运动 token 与双手关节输出"
              },
              {
                "title": "官方模型卡",
                "url": "https://nvlabs.github.io/GR00T-WholeBodyControl/model_card.html",
                "focus": "50 Hz 控制、64 维 token 与各公开权重的参考窗口"
              }
            ]
          },
          {
            "id": "latent",
            "title": "LATENT：银河通用与清华如何让 G1 接网球",
            "kicker": "2026.03 · 清华 / Galbot 等 · 动作先验、PPO 与手腕修正",
            "figureId": "latent",
            "summary": "打网球把移动、平衡、挥拍和来球时机绑在一起。LATENT 先从人的动作片段学会身体协调，再用球的反馈选择动作，并单独修正拍面方向。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "机器人",
                  "Unitree G1；右手腕安装球拍"
                ],
                [
                  "高层输入",
                  "机器人本体状态、机身全局位姿、球状态"
                ],
                [
                  "高层动作",
                  "潜在动作 z + 右手腕修正指令"
                ],
                [
                  "执行接口",
                  "解码器给出身体关节目标，与手腕指令合并后交给 PD"
                ],
                [
                  "感知来源",
                  "外部光学动捕测量机器人与球；球速由位置历史估计"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "学会身体协调",
                "input": "正反手、侧移等动作片段",
                "output": "可执行的人形运动追踪器"
              },
              {
                "label": "压成技能表示",
                "input": "追踪器的状态与动作",
                "output": "连续潜在动作空间与解码器"
              },
              {
                "label": "学会接球选择",
                "input": "身体反馈 + 球状态",
                "output": "PPO 选择技能并修正手腕"
              },
              {
                "label": "闭环挥拍",
                "input": "动捕更新 + 最新关节状态",
                "output": "新的关节目标与下一次反馈"
              }
            ],
            "sections": [
              {
                "title": "先学会怎样动，再学会什么时候动",
                "paragraphs": [
                  "LATENT 使用正手、反手和侧向移动等人体动作片段作为运动先验。片段提供挥拍与步法的身体协调方式，来球的位置、速度和击球时机则在接球任务中继续学习。作者项目页展示了 G1 与人的连续回合，以及追球时的步法切换。",
                  "可以把一次击球拆成三个同时发生的问题：脚把身体送到位置，躯干保持支撑并带动手臂，球拍在接触时刻达到合适姿态。单独评价关节轨迹是否像人，会遗漏球拍与球的相对位置；只看是否碰到球，又看不出身体运动的质量。"
                ]
              },
              {
                "title": "潜在动作 z 是协调动作的控制接口",
                "paragraphs": [
                  "论文把追踪器蒸馏成带潜变量的解码器；高层通过 z 调用身体技能，并直接给出右手腕修正。Latent Action Barrier 按当前状态下先验的均值与标准差约束 z 的探索范围。",
                  "理解这个接口时，先盯住解码器：它同时读取 z 和身体状态，因此相同的技能意图能够随当前姿态调整关节。再看手腕分支：拍面角度对回球方向很敏感，给它单独的修正通道，便于把精细接触调整接到全身协调之上。"
                ]
              },
              {
                "title": "PPO 优化的是任务，先验组织探索空间",
                "paragraphs": [
                  "论文用 PPO 训练高层接球策略。技能先验决定可调用的动作结构，任务奖励评价这些动作在球场上的结果；两者通过高层动作连在一起。",
                  "从优化角度理解：动作空间决定“尝试什么”，奖励决定“什么值得保留”。把探索放到协调的技能空间，可以让许多候选动作自带步法与挥拍结构。约束尺度随状态变化则允许不同动作阶段拥有不同调整幅度；读公式时关注尺度如何进入 z，就能理解这层约束的作用。"
                ]
              },
              {
                "title": "从球的位置到下一次挥拍，反馈要及时",
                "paragraphs": [
                  "实机使用外部光学动捕获取球与机身的全局状态。官方仓库补充了 120 Hz 动捕相机和 19 × 15 米实验区域，并提供动作数据对齐到默认 50 Hz 控制频率的处理流程。",
                  "速度估计来自位置随时间的变化。位置抖动经过差分会被放大，因此控制系统需要在平滑程度和反应速度之间选择：窗口越长，速度通常越稳定，新的变化传入策略也越慢。读数据流图时，应把测量时刻、状态估计和策略执行看成连续的一条时间链。"
                ]
              },
              {
                "title": "把论文接回运动学与控制基础",
                "paragraphs": [
                  "官方数据处理代码会重采样动作并重新计算速度；可选的平滑起步使用带足端和质心约束的 QP 逆运动学。人体姿态因此要先变成符合机器人骨架与支撑条件的参考动作，才进入策略训练。",
                  "沿图阅读时依次确认四件事：参考姿态属于哪个坐标系，策略实际输出哪个量，PD 怎样把目标角变成力矩，执行后的身体与球状态怎样回到输入。这四处接口把运动学、模仿学习、强化学习和状态估计连成一个系统。"
                ]
              }
            ],
            "takeaway": "LATENT 的主线是“动作片段→身体技能→球状态驱动的选择与修正”。PPO、动作先验、手腕控制和外部状态测量共同完成一次闭环击球。",
            "sources": [
              {
                "title": "LATENT · 原论文",
                "url": "https://arxiv.org/html/2603.12686v1",
                "focus": "三阶段方法；§3.3 高层动作与 LAB；§4.3 实机状态来源"
              },
              {
                "title": "LATENT · 作者项目页",
                "url": "https://zzk273.github.io/LATENT/",
                "focus": "清华 / Galbot 等作者机构、G1 连续回合与追球步法"
              },
              {
                "title": "LATENT · 官方实现",
                "url": "https://github.com/GalaxyGeneralRobotics/LATENT",
                "focus": "动作重采样、QP 起步处理、追踪训练与动捕部署配置"
              }
            ]
          },
          {
            "id": "adapt",
            "title": "AdaPT：让挥拍动作的节奏跟上真实来球",
            "kicker": "2026.08 · 动作规划与追踪 · 速度适配、回球与发球",
            "figureId": "adapt",
            "summary": "同一条挥拍轨迹，执行早一点或晚一点，击球结果就会改变。AdaPT 把动作内容与推进速度一起交给高层规划，让追踪器提前学会适应快慢变化。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "运动资料",
                  "转播视频恢复的人体动作，以及动捕动作；统一重定向到机器人"
                ],
                [
                  "回球规划",
                  "身体与球轨迹信息 → 动作潜变量 z、速度变量 α"
                ],
                [
                  "底层执行",
                  "参考姿态 + 本体反馈 → 关节目标 → PD"
                ],
                [
                  "发球分支",
                  "发球参考动作、速度适配与残差动作修正"
                ],
                [
                  "真实感知",
                  "主实验使用动捕；视觉回球配置为六相机，视觉发球使用双目"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "恢复参考动作",
                "input": "转播视频 / 动捕",
                "output": "重定向后的挥拍与步法"
              },
              {
                "label": "学习快慢追踪",
                "input": "改变推进速度的参考姿态",
                "output": "适应速度变化的关节策略"
              },
              {
                "label": "按来球规划",
                "input": "身体状态 + 球轨迹",
                "output": "动作内容 z + 执行速度 α"
              },
              {
                "label": "持续校正执行",
                "input": "最新感知与执行反馈",
                "output": "更新参考动作并驱动球拍"
              }
            ],
            "sections": [
              {
                "title": "运动轨迹还有一条时间轴",
                "paragraphs": [
                  "先把动作写成“姿态随进度变化”。姿态决定手臂怎样摆，进度决定此刻摆到哪里。球拍到达正确位置需要二者同时匹配：身体轨迹合理，接触时刻也要对上。速度适配正是在学习怎样推进这条时间轴。",
                  "AdaPT 的作者项目页给出从职业球员视频恢复动作、重定向到机器人，以及 G1 和 Atom P3 的回球展示。视频提供可学习的运动形态；实机执行还要把这些形态与当前来球和身体反馈连接起来。"
                ]
              },
              {
                "title": "先让追踪器经历快动作和慢动作",
                "paragraphs": [
                  "公开的第一阶段实现会随机采样参考动作的推进时间，把采样值加入观测，策略仍然输出关节位置动作。这样，同一段身体动作可以在不同节奏下反复练习。",
                  "这一步给出了一个实用的分工：高层决定节奏变化，底层学习在这种变化下维持姿态跟踪。若只在固定节奏练习，突然加速会同时改变目标位移、速度和所需力矩，追踪器面对的输入与动力学条件都会变化。"
                ]
              },
              {
                "title": "规划器同时决定做什么、推进多快",
                "paragraphs": [
                  "回球分支用运动生成器产生下一参考状态，高层同时输出潜变量 z 与速度变量 α。α 调整相邻生成状态之间的推进量，调整后的状态继续进入后续生成。",
                  "按这个结构理解，速度信号同时影响眼前的跟踪目标与下一步的生成起点，因而能让整条规划链围绕实际执行节奏展开。读图时可把 z 标成“动作内容”，把 α 标成“动作进度”，两条信号的职责就清楚了。"
                ]
              },
              {
                "title": "发球与回球，使用不同的动作结构",
                "paragraphs": [
                  "回球需要回应不断变化的来球，发球则由自身抛球启动。AdaPT 为回球使用动作生成器；发球沿参考动作推进，并加入残差动作来调整执行。两条分支都包含速度适配。",
                  "残差控制可以写成“基础动作 + 修正量”。基础动作保留运动形态，修正量处理当前偏差。阅读这类系统时，应同时检查修正量施加在哪个接口，以及奖励怎样协调接触结果与参考动作。"
                ]
              },
              {
                "title": "球的感知与机器人定位一起决定反馈质量",
                "paragraphs": [
                  "论文主实验采用动捕；视觉方案分别使用六相机回球和双目发球，户外机器人全局定位使用 VIVE Tracker。这里要顺着两条感知线读：一条估计球的位置与轨迹，另一条确定机器人在场地中的位姿。",
                  "两者进入共同坐标系后，才能计算球相对球拍的运动。由此可以把标定知识接回来：相机外参、机器人位姿和时间同步都会影响接触时刻的相对位置估计。动作生成之后，几何和反馈仍然参与每一次击球。"
                ]
              }
            ],
            "takeaway": "AdaPT 把动作形态与执行节奏一起建模。参考动作如何生成、时间怎样推进、追踪误差怎样反馈，构成从视频动作走向真实击球的关键连接。",
            "sources": [
              {
                "title": "AdaPT · 原论文",
                "url": "https://arxiv.org/html/2608.20087v1",
                "focus": "§3.2–3.3 速度适配及发球/回球；§3.5 真实感知"
              },
              {
                "title": "AdaPT · 作者项目页",
                "url": "https://humanoidtennis.github.io/AdaPT/",
                "focus": "人体视频、动作重定向、G1 / Atom P3 回球与发球展示"
              },
              {
                "title": "AdaPT · 官方代码",
                "url": "https://github.com/noitom-robotics/AdaPT",
                "focus": "已发布的第一阶段发球追踪配置与模型"
              },
              {
                "title": "AdaPT · 速度随机化与控制接口",
                "url": "https://github.com/noitom-robotics/AdaPT/blob/main/src/mjlab/tasks/adapt_tennis/stage1_tracking_env_cfg.py",
                "focus": "apply_stage1_random_dt_curriculum、motion_dt_sample、JointPositionActionCfg"
              }
            ]
          },
          {
            "id": "athlete",
            "title": "ATHLETE：把跑动和挥拍组合成会接球的策略",
            "kicker": "2026.10 · 预印本 · 动作组合、教师—学生与 PPO",
            "figureId": "athlete",
            "summary": "先用公共跑动数据和网球视频合成接球动作，再把参考动作的知识蒸馏进反应式策略。实机根据球与身体的观测持续决定动作。",
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "动作来源",
                  "LAFAN1 跑动片段 + 普通网球视频中的挥拍"
                ],
                [
                  "训练桥梁",
                  "轨迹引导的动作匹配 → 时间自适应教师 → 在线 DAgger 蒸馏 → PPO 微调"
                ],
                [
                  "实机观测",
                  "身体状态与历史、球位置和速度、球拍状态、目标落点；球与机器人全局位姿由外部动捕提供"
                ],
                [
                  "动作接口",
                  "单个学生策略输出 29 维关节动作，控制频率 50 Hz"
                ],
                [
                  "阅读重点",
                  "参考动作在训练时提供监督；部署保留历史编码器与学生动作网络"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "合成动作",
                "input": "跑动库 + 视频挥拍 + 目标击球位置",
                "output": "连贯的跑到位—挥拍参考"
              },
              {
                "label": "学会赶上球",
                "input": "参考动作 + 指定击球时间",
                "output": "会调动作节奏的教师策略"
              },
              {
                "label": "转成观测驱动",
                "input": "学生实际到达的状态 + 教师动作标签",
                "output": "DAgger 蒸馏，再用 PPO 改进回球"
              },
              {
                "label": "实机闭环",
                "input": "球、身体与球拍的当前和历史观测",
                "output": "关节动作 → 运动后的新观测"
              }
            ],
            "sections": [
              {
                "title": "先把数据问题拆成跑动和挥拍",
                "paragraphs": [
                  "接球动作同时包含移动、转身、引拍和击球。逐条采集所有组合，数据量会随来球位置和速度迅速增长。可以先保存可复用的跑动，再把它接到适合的挥拍动作上。",
                  "ATHLETE 使用轨迹引导的动作匹配：先规划机身怎样接近击球点，再从跑动库中找匹配片段，连接视频恢复的挥拍。物理仿真中的跟踪执行进一步修正动作。"
                ]
              },
              {
                "title": "同一个击球位置，也需要不同的节奏",
                "paragraphs": [
                  "球拍到对位置的同时，还必须赶上球。可以把动作相位理解为播放指针：姿态序列决定每一帧的形状，相位推进决定什么时候走到那一帧。",
                  "时间自适应教师在训练时接收击球期限，并学习调整动作相位。这样，同一段动作可以服务不同到达时刻，为后续学生提供更丰富的监督。"
                ]
              },
              {
                "title": "DAgger 把教师知识交给学生",
                "paragraphs": [
                  "教师借助参考动作知道接下来该怎样动；学生学习从球与身体的历史中推断动作。在线 DAgger 让学生实际执行，再向教师查询这些状态下的动作标签。",
                  "这里要抓住数据分布的变化：学生偏离原轨迹后，身体位置和重心也改变。对它真实到达的状态继续给指导，才能学习如何接着完成动作。参考信息还通过训练中的表示对齐传给学生。"
                ]
              },
              {
                "title": "PPO 接着优化击球结果",
                "paragraphs": [
                  "动作模仿提供协调的身体运动，任务奖励进一步关注击球后的球路。论文在蒸馏后，用 PPO 调整策略，奖励联系挥拍、过网与落点，并随机化球和球拍的物理参数。",
                  "读这类方法时，把三个学习目标依次连起来：参考跟踪塑造动作，蒸馏改变策略能使用的输入，任务优化让动作服务最终结果。PPO 处在最后这一步，也参与教师训练。"
                ]
              },
              {
                "title": "用实验指标理解一次回球",
                "paragraphs": [
                  "实机接球需要连续的状态更新；论文用外部动捕估计球和机器人位姿，学生以 50 Hz 输出关节动作。原图中的训练分支最终汇入这个观测—动作反馈环。",
                  "项目页报告人工投球实验，每侧 30 次。正手击中 27 次、过网 14 次；反手击中 26 次、过网 16 次。击中率回答接触是否发生，过网率回答球有没有越网，落点误差则回答回球离目标多远。按这三个问题读结果，就能看出下一步要改善的环节。"
                ]
              }
            ],
            "takeaway": "ATHLETE 的研究推进是把可复用的跑动与挥拍转成训练监督，再学成直接响应球和身体观测的策略。",
            "sources": [
              {
                "title": "ATHLETE · 原论文 v1",
                "url": "https://arxiv.org/html/2610.13572v1",
                "focus": "§III 动作组合；§IV 教师、DAgger 与 PPO；§V-C 实机接口"
              },
              {
                "title": "ATHLETE · 作者项目页",
                "url": "https://hazintihoa.github.io/athlete.github.io/",
                "focus": "框架图、动作匹配可视化与 60 次人工投球实验"
              }
            ]
          },
          {
            "id": "rma",
            "title": "RMA：用身体的反馈判断地面和负载",
            "kicker": "2021 · 足式控制 · 特权信息训练与历史适配",
            "figureId": "rma",
            "summary": "摩擦、负载和电机强度影响同一个动作的后果。RMA 先让策略学会按环境条件行动，再训练一个模块从最近的身体反馈中估计这些条件的行为表示。",
            "sections": [
              {
                "title": "策略看见什么，又控制什么",
                "paragraphs": [
                  "A1 的当前状态有 30 维：12 个关节角、12 个关节速度、机身横滚与俯仰角，以及 4 个足端接触标志。再输入上一步的 12 维动作和 8 维环境表示 z，策略输出下一步的 12 个目标关节角。",
                  "目标角交给 PD 控制器产生电机力矩。这样，策略负责选择腿的姿态，底层控制器负责追踪；读图时要把“网络输出的动作”和“电机实际收到的力矩”分开。"
                ]
              },
              {
                "title": "第一阶段：PPO 学会按环境行动",
                "paragraphs": [
                  "仿真能直接提供负载、摩擦、电机强度等 17 维环境参数 e。环境编码器把 e 压成 8 维 z，策略据此调整步态。编码器和策略一起用 PPO 学习，奖励鼓励前进，并惩罚过大的做功、冲击和不平滑动作。",
                  "z 的每一维由任务优化形成，并不要求分别对应摩擦或质量。它保留的是能改变动作选择的信息，所以部署时需要估计的是行为相关的表示。"
                ]
              },
              {
                "title": "第二阶段：历史动作成为探测信号",
                "paragraphs": [
                  "适配模块读取最近 50 步、约 0.5 秒的状态—动作历史，用一维时序卷积预测 ẑ。训练标签是第一阶段编码器给出的 z，优化目标是两者的均方误差；此时基础策略与环境编码器保持固定。",
                  "采集历史时，基础策略实际使用当前预测的 ẑ 行走。随后再用仿真真值纠正适配模块，因此训练数据包含估计不准时产生的身体反应。这一步把适配模块自己的误差纳入了学习过程。"
                ]
              },
              {
                "title": "部署时，快控制与慢估计并行",
                "paragraphs": [
                  "适配模块以约 10 Hz 更新环境表示，基础策略以 100 Hz 读取最新 ẑ 和当前状态，持续给出关节目标。地面和负载通常比关节运动变化更慢，因此两种频率可以分工。",
                  "在线适配来自历史输入更新引起的网络输出变化，部署时网络参数固定。脚打滑后，动作与实际运动的关系改变，时序模块据此调整 ẑ，策略随之改变步态和用力。"
                ]
              },
              {
                "title": "看消融，才能判断适配有没有作用",
                "paragraphs": [
                  "论文仿真测试中，RMA 成功率为 73.5%，去掉适配模块为 52.1%，直接获得真实环境表示的 Expert 为 76.2%。每项汇总 3 个随机初始化，每个初始化测试 1000 回合，并在回合内改变环境参数。",
                  "这三组比较分别呈现历史适配的贡献，以及相对完美环境信息还剩多少差距。实机的油滑地面实验则把环境表示、关节力矩与接触时序放在同一时间轴上，展示适配如何随接触变化发生。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "当前观测",
                  "30 维本体状态 + 上一步 12 维关节动作"
                ],
                [
                  "训练特权输入",
                  "17 维环境参数 e，经编码器变成 8 维行为表示 z"
                ],
                [
                  "部署适配输入",
                  "最近 50 步状态—动作历史，约 0.5 秒；估计 ẑ"
                ],
                [
                  "训练目标",
                  "阶段一：PPO 回报最大化；阶段二：环境表示的均方误差"
                ],
                [
                  "动作与执行",
                  "12 个关节目标角→PD→力矩；策略 100 Hz、适配约 10 Hz"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "仿真策略学习",
                "input": "环境真值 e + 当前身体状态",
                "output": "PPO 训练编码器与基础策略"
              },
              {
                "label": "历史适配学习",
                "input": "自身估计驱动的行走历史 + 真值 z",
                "output": "能预测 ẑ 的时序模块"
              },
              {
                "label": "在线状态估计",
                "input": "实机最近 0.5 秒状态与动作",
                "output": "约 10 Hz 的环境表示 ẑ"
              },
              {
                "label": "关节控制",
                "input": "当前状态 + 最新 ẑ",
                "output": "100 Hz 目标角，经 PD 产生力矩"
              }
            ],
            "takeaway": "PPO 负责把环境条件变成有效步态，历史适配负责从动作后果中恢复这些条件的表示；两者在部署时通过 ẑ 接起来。",
            "sources": [
              {
                "title": "RMA · 原论文",
                "url": "https://arxiv.org/html/2107.04034v1",
                "focus": "§III 两阶段训练与异步部署；§IV 观测、动作和 PPO；表 II 消融"
              },
              {
                "title": "RMA · 作者项目页与实机视频",
                "url": "https://ashish-kmr.github.io/rma-legged-robots/",
                "focus": "负载、油滑地面与复杂地形的实机表现"
              }
            ]
          },
          {
            "id": "walk-minutes",
            "title": "Walk in Minutes：PPO 怎样训练数千台四足机器人",
            "kicker": "2021 · 足式控制 · GPU 采样、PPO 与地形难度",
            "figureId": "walk-minutes",
            "summary": "论文把采样、物理仿真、奖励计算和策略更新放到同一张 GPU。关键问题随之变成：多少机器人、每台走多少步，以及怎样处理短采样片段。",
            "sections": [
              {
                "title": "先看控制接口，再看训练速度",
                "paragraphs": [
                  "ANYmal 策略读取机身线速度、角速度、重力方向、关节位置与速度、上一步动作，以及机身周围 108 个地形高度测量值。再结合目标速度和朝向，输出目标关节角，经 PD 控制器产生力矩。",
                  "地形测量给出地面相对机身的高度，让策略提前调整抬腿。训练奖励同时考虑速度跟踪、力矩、关节加速度、动作变化和碰撞，把“走到哪里”与“怎样走”连接起来。"
                ]
              },
              {
                "title": "每轮 PPO 的数据量由两个数相乘",
                "paragraphs": [
                  "一轮数据量 B=机器人数量 N×每台采样步数 T。部署实验使用 4096 台机器人、98304 个样本，等于每台采集 24 步，约 0.5 秒。随后估计优势，用 PPO 更新策略和价值网络，再用新策略继续采样。",
                  "全部张量留在 GPU，减少仿真与训练之间的数据搬运。固定 B 时，增大 N 就会缩短 T：并行环境更丰富，但每段时间信息更短，GAE 能利用的连续奖励也随之减少。"
                ]
              },
              {
                "title": "一段采样结束，机器人继续走",
                "paragraphs": [
                  "24 步是一次更新收集的片段长度，完整回合最长为 20 秒，因此一个回合会跨越多次 PPO 更新。机器人摔倒属于任务终止；到达时间上限则是采集流程把回合截断。",
                  "对于时间截断，价值目标还应接上最终状态的预测价值。否则会把本来还能继续行走的状态当成没有未来回报。论文附录中，这项超时 bootstrap 降低了价值误差，并使总奖励提高约 10%–20%。"
                ]
              },
              {
                "title": "地形难度由每台机器人的表现推动",
                "paragraphs": [
                  "不同类型和难度的地形预先铺在同一张地图上。机器人走出当前区域，下回合升一级；移动距离不足指令要求的一半，就降低一级；完成最高级后随机回到其他等级，持续覆盖多种地形。",
                  "为了对接实机，训练还随机化摩擦、加入观测噪声与推力；ANYmal 的执行器动力学由 LSTM 模型在仿真中近似。策略输出后，执行器怎样产生力矩，也是迁移链的一部分。"
                ]
              },
              {
                "title": "速度实验比较了时间与策略质量",
                "paragraphs": [
                  "图 4 固定批量、逐渐增加机器人数量，同时绘制训练耗时和最终奖励。机器人太多导致单段历史过短，奖励会下降；约 2048–4096 台、10万–20万样本的配置，在该任务上取得较好的时间与质量平衡。",
                  "最终复杂地形策略用 1500 次更新，在 RTX A6000 上训练不到 20 分钟，并部署到 ANYmal C。这个结果把硬件、样本批量和真实机器人验证放在同一个实验设定里。"
                ]
              }
            ],
            "specs": {
              "columns": [
                "接口",
                "论文设定与含义"
              ],
              "rows": [
                [
                  "观测输入",
                  "本体状态、速度/朝向指令、上一动作、108 个地形高度测量"
                ],
                [
                  "策略动作",
                  "目标关节角，经底层 PD 转为力矩"
                ],
                [
                  "PPO 数据批量",
                  "4096 台×24 步=98304 样本；一段约 0.5 秒"
                ],
                [
                  "回合与价值目标",
                  "回合最长 20 秒；时间截断使用最终状态价值 bootstrap"
                ],
                [
                  "训练与部署",
                  "1500 次更新；RTX A6000 上复杂地形训练不足 20 分钟；ANYmal C 实机验证"
                ]
              ]
            },
            "pipeline": [
              {
                "label": "并行采样",
                "input": "4096 台机器人的当前观测",
                "output": "每台 24 步，共 98304 样本"
              },
              {
                "label": "优势与目标",
                "input": "奖励、价值、终止或超时标志",
                "output": "GAE 优势与价值训练目标"
              },
              {
                "label": "PPO 更新",
                "input": "旧策略样本与优势",
                "output": "新策略和价值网络"
              },
              {
                "label": "继续交互",
                "input": "新策略 + 按表现调整的地形等级",
                "output": "下一批轨迹与关节动作"
              }
            ],
            "takeaway": "PPO 的机器人实现要同时设计并行数量、连续采样长度和价值目标；全 GPU 管线把这些设计变成了可快速迭代的训练系统。",
            "sources": [
              {
                "title": "Learning to Walk in Minutes · 原论文",
                "url": "https://arxiv.org/html/2109.11978v3",
                "focus": "§2 PPO 批量与超时；§3 地形、观测和迁移；图 4 并行数量实验；附录 A.2"
              },
              {
                "title": "Legged Gym · 作者项目页",
                "url": "https://leggedrobotics.github.io/legged_gym/",
                "focus": "论文、开源训练框架与机器人演示"
              },
              {
                "title": "Legged Gym · 官方代码",
                "url": "https://github.com/leggedrobotics/legged_gym",
                "focus": "环境配置、奖励计算、机器人状态及 PPO 训练接口"
              }
            ]
          }
        ]
      }
    }
  }
];
globalThis.ATLAS_EXTRA_NEWS = [
  {
    "id": "frontier-molt",
    "date": "2026.11.25",
    "label": "Loop Transformer · ByteDance Seed",
    "title": "MoLT：用混合循环注意力改写 Loop Transformer 的效率边界",
    "teaser": "ByteDance Seed 提出 Mixture-of-Loops Transformer，把 KV 当作跨循环记忆并实现单次遍历解码。",
    "lead": "Looped Transformer 通过重复调用共享层提升有效深度与表达能力，但串行循环会放大推理延迟。ByteDance Seed 联合华中科大、多伦多大学提出 MoLT，重新审视相邻循环之间究竟应该传递什么状态。",
    "change": "核心组件 MoLA 把键和值（KV）当作跨深度与跨循环可选择复用的记忆：MoLT-R 保留残差流以强化表达；MoLT-KV 从词嵌入重启并读取前序循环记忆 KV，消除同位置跨循环依赖，配合 loop forcing 实现并行训练与单次遍历解码；U-MoLT 分离记忆构建与预测读出。400B token 预训练中，U-MoLT 在 700M/1.5B 稠密与 3B MoE 上超越 OLMo3（700M 达到 1.7× 交叉熵 token 效率，3B MoE 10 项任务准确率提升 2.1 个百分点），并在小规模模型上做到与非循环基线持平的推理延迟。",
    "learn": "先看“大模型怎样跑起来”中的 KV Cache 与 MoE 机制，再对照普通残差循环与 MoLT-KV 的数据流，分辨循环深度提升为什么不再必然带来成倍解码延迟。",
    "sources": [
      {
        "title": "Mixture-of-Loops Transformer (arXiv:2611.34923)",
        "url": "https://arxiv.org/abs/2611.34923"
      }
    ],
    "related": [
      "cs336",
      "hf-kv-cache",
      "annotated-transformer"
    ],
    "category": "llm",
    "guideId": "llm-inference",
    "track": "loop-arch"
  },
  {
    "id": "frontier-harness-zero",
    "date": "2026.11.18",
    "label": "Agent Harness · Google / PKU（v2 修订）",
    "title": "Harness-Zero：通过 Agent-as-Harness 将专用脚手架蒸馏进模型权重",
    "teaser": "北京大学联合 Google、香港科技大学提出 Harness 蒸馏，部署时摘掉专用脚手架仍能超越原表现并大幅省 token。",
    "lead": "专用 Agent Harness 能显著拉升模型表现，但收益在部署时被死死绑在脚手架上，不同领域与模型又难以共用同一套配置。北京大学、Google 与香港科技大学提出 Harness-Zero（v1 发于 2026.09.21，v2 修订于 2026.11.18），研究如何在训练期把专用 Harness 诱导出的行为内化进模型参数。",
    "change": "针对优化 Harness 与固定目标 Harness 动作空间和可见信息不一致的难题，论文提出 Agent-as-Harness：由引导型 Agent 参照优化后的 Harness，在执行前按目标 Harness 的动作空间修正学生模型输出，将其转化为可直接微调的示范轨迹。横跨知识工作、工具使用与科学三个领域的实验显示，部署时移除专用 Harness 后，基础模型宏平均任务成功率从 23.3% 跃升至 44.3%（高于仍挂载该 Harness 时的 41.7%），推理 token 消耗降低 27%–86%，并对 28 种 Harness 诱导行为模式取得 82.3% 的平均恢复率。",
    "learn": "把“Agent 前沿”里的轨迹训练与推理时脚手架放在一起看：先辨别哪些能力适合留在运行时 Harness，哪些高频操作模式值得蒸馏回模型权重以降低推理开销。",
    "sources": [
      {
        "title": "Harness-Zero v2 (arXiv:2609.24974)",
        "url": "https://arxiv.org/abs/2609.24974"
      }
    ],
    "related": [
      "cs336",
      "hf-dpo"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-harness"
  },
  {
    "id": "frontier-self-improving-harness",
    "date": "2026.11.17",
    "label": "Agent Harness · Google",
    "title": "能自我改进的 Agent Harness：从调提示词转向演化运行时代码",
    "teaser": "Google 提出自改进 Agent Harness 统一框架，用模块化代码补丁与验证门控替代手工堆提示词。",
    "lead": "基础模型能否作为自治 Agent 完成长任务，不仅取决于权重，同样取决于管理上下文、控制循环、工具沙箱与终止校验的 Agent Harness。Google 团队针对静态脚手架跨模型退化问题，提出自改进 Harness 的统一架构框架。",
    "change": "框架将四个可编辑运行时模块（上下文与状态、Agent 控制、动作接口、校验与恢复）与四阶段闭环（诊断失败轨迹、生成代码补丁、门控验证、部署更新）结合，能从长轨迹中自动提炼预终止校验器、死循环熔断器与持久记忆等可复用机制，并系统防范提示词膨胀、刷榜作弊与评测器篡改。SWE-bench Lite 实验表明，带验证门控的模块化演化在显著更低 token 成本下优于提示词反思与整套 Harness 重写。",
    "learn": "结合“Agent 前沿”专题拆解一次失败轨迹：区分哪些错误来自底层模型能力上限，哪些来自 Harness 的上下文截断、循环控制或缺少终止校验。",
    "sources": [
      {
        "title": "Harnesses That Improve Themselves (arXiv:2611.22299)",
        "url": "https://arxiv.org/abs/2611.22299"
      }
    ],
    "related": [
      "cs336"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-harness"
  },
  {
    "id": "frontier-sim-crsi",
    "date": "2026.11.13",
    "label": "RSI · Google DeepMind / Cloud AI",
    "title": "Self-Improvement Memory：让递归自我改进跨模型、跨基准持续累积",
    "teaser": "Google Cloud AI 与 Google DeepMind 研究持续递归自我改进（CRSI），为优化器本身建立演化记忆。",
    "lead": "现有的 Harness 优化与自我改进大多固定在单一策略模型和单一基准上；一旦更换底层模型或迁移到新数据集，只保留最终代码往往丢失历史修改动机，导致优化器反复踩坑。Google Cloud AI 与 Google DeepMind 由此提出持续递归自我改进（CRSI）设定与 Self-Improvement Memory（SIM）。",
    "change": "SIM 并非服务于解题策略，而是面向优化器本身的结构化记忆：它按高频 Harness 问题归类历史改动，记录修改理由、预期与实测结果以及评测上下文，并在后续迭代中持续扩充。跨四个领域的跨数据集与跨模型实验显示，带 SIM 的续优化显著优于仅延续 Harness 或仅记录根因的基线；在编程领域的 10 组独立源运行配对续优化中，最终得分平均提高 2.36 分（p = 0.003）。",
    "learn": "读“Agent 前沿”中的长期记忆机制时，把“任务执行记忆”和“优化器演化记忆”分开对比：前者记录怎么做题，后者记录为什么改系统以及改完是否真的有效。",
    "sources": [
      {
        "title": "Self-Improvement Memory (arXiv:2611.18856)",
        "url": "https://arxiv.org/abs/2611.18856"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "rsi"
  },
  {
    "id": "frontier-harness-verification",
    "date": "2026.10.25",
    "label": "Agent Harness · Alibaba Group",
    "title": "重新审视 Agent Harness 中的验证机制：何时介入、由谁评审",
    "teaser": "阿里巴巴团队系统评测 4 层生命周期、17 种验证设计，将独立评审定位为高性价比的推理时扩展轴。",
    "lead": "验证与修订是 Agent Harness 提升输出质量的关键环节，但验证该放在任务哪一步、用自检还是独立评审、成本收益如何权衡，一直缺乏系统实证。阿里巴巴团队联合康奈尔大学将验证视为推理时扩展（test-time scaling）的独立维度，给出跨模型对比结论。",
    "change": "研究覆盖初始指令、执行中提醒、完成门控与独立评审四个生命周期层级，在 Terminal-Bench、SWE-bench Verified 及新提出的 VisualBench 上横向比较 7 个前沿编程模型与 17 种设计。结果显示：初始指令与中途提醒收益有限且依赖模型；完成门控收益更大但成本攀升明显；独立 Critic 评审性价比最优，在 Terminal-Bench 与 SWE-bench Verified 上分别提升 5.9–9.5 与 3.9–6.6 个百分点（成本仅约 1.13–1.25× 与 1.00–1.04×），在 VisualBench 上获得 13.2–23.8 分净偏好优势。",
    "learn": "对照“推理时计算”专题里的采样与验证器分工，在固定总 token 预算下比较“自己多想几轮”和“引入独立评审器打分修订”的准确率—成本曲线。",
    "sources": [
      {
        "title": "Rethinking Verification in Agent Harnesses (arXiv:2610.34577)",
        "url": "https://arxiv.org/abs/2610.34577"
      }
    ],
    "related": [
      "cs336"
    ],
    "category": "llm",
    "guideId": "llm-test-time-compute",
    "track": "agent-harness"
  },
  {
    "id": "frontier-harness2",
    "date": "2026.10.09",
    "label": "Agent Harness · RSI · Google Cloud AI Research",
    "title": "Harness²：面向开放世界的双层递归 Agent Harness 演化框架",
    "teaser": "Google Cloud AI Research 提出任务级与脚手架级双层递归，无需真值验证器也能在线演化 Harness。",
    "lead": "将递归自我改进（RSI）用于 Agent Harness 在开放世界面临两大障碍：测试时任务往往前所未见、缺少 ground-truth 验证器指导修改，且单任务上的改进难以迁移到新场景。Google Cloud AI Research 联合西北大学提出即插即用的双层递归框架 Harness²。",
    "change": "第一层“任务级递归”通过对比式 Propose-Probe-Compose 步骤，在没有真值验证器的情况下可靠评估并改进当前任务的 Harness，且支持并行或串行扩展递归预算；第二层“Harness 级递归”从历次编辑中提炼经验，持续更新用于改进的元 Harness 以适配未来任务。跨 3 项专业基准与 4 组模型—Harness 配置，仅单步即可稳定提升 GLM-5 与 Gemini 3.5 Flash：WorkBuddy-Bench 最高提升 11.5 分、JobBench 提升 4.5 分、LAB 提升 11.8 个百分点，并随递归预算增加持续扩大优势。",
    "learn": "对照“Agent 前沿”与 Dream-RSI 一起读：重点关注在缺乏自动单测或标准答案的开放任务里，对比式探测（Propose-Probe-Compose）如何替代真值验证器提供优化信号。",
    "sources": [
      {
        "title": "Harness² (arXiv:2610.14224)",
        "url": "https://arxiv.org/abs/2610.14224"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-harness"
  },
  {
    "id": "frontier-looped-moe-scaling",
    "date": "2026.09.30",
    "label": "Loop Transformer · Meta AI",
    "title": "Looped MoE 的联合缩放定律：循环深度与稀疏专家怎样叠加增益",
    "teaser": "Meta AI 首次将循环次数与 MoE 稀疏度纳入统一 Scaling Laws，在万亿 token 规模验证 2× 推理参数效率。",
    "lead": "Looped Transformer 通过参数复用加深计算深度，MoE 通过稀疏激活扩大总容量，但以往缩放定律大多将两条扩展轴分开建模。Meta AI 提出 Loop Scaling Laws，将循环次数、稀疏度、模型规模与数据量放入同一预测公式。",
    "change": "核心是一个有界且依赖稀疏度的循环映射，用于刻画循环带来的有效参数增益以及 MoE 稀疏度如何进一步放大这一增益，并能退化回标准稠密与 MoE 缩放定律。评测表明稀疏度带来约 3× 激活参数效率、循环在推理任务上带来约 2× 总参数效率；在万亿 token 规模下，按定律选定循环次数的 Looped MoE 在匹配训练算力时，推理基准追平约 2× 参数量的非循环 MoE，同时保留测试时按循环扩展计算的能力。",
    "learn": "先回顾“预训练数据与规模规律”中的 Chinchilla 算力最优配比，再思考当引入“循环次数”和“专家稀疏度”两个维度后，固定算力与显存预算的最优架构点如何移动。",
    "sources": [
      {
        "title": "Scaling Laws for Looped Mixture of Experts (arXiv:2609.40316)",
        "url": "https://arxiv.org/abs/2609.40316"
      }
    ],
    "related": [
      "cs336",
      "annotated-transformer"
    ],
    "category": "llm",
    "guideId": "llm-pretraining-data",
    "track": "loop-arch"
  },
  {
    "id": "frontier-dream-rsi",
    "date": "2026.09.14",
    "label": "RSI · Google DeepMind",
    "title": "Dream-RSI：用历史探索树构建回放模拟器，加速递归自我改进",
    "teaser": "Google DeepMind 联合高校团队提出离线“做梦”机制，在不改动基础模型的前提下递归优化探索策略。",
    "lead": "自治探索 Agent 走向递归自我改进时面临两难：固定探索策略难以适配扩张的搜索空间，而在线元策略优化又受限于长周期验证的昂贵延迟。Google DeepMind 联合马里兰大学、弗吉尼亚大学提出 Dream-RSI，把历史发现记录转化为可反复推演的演化世界。",
    "change": "系统在不修改底层基础 Agent 的前提下引入轻量可编程编排层，将历次搜索沉淀的发现树直接作为已实现搜索空间的精确回放模拟器；通过在该模拟器内离线“做梦”，以极低成本获得离策略反馈来评估和迭代候选探索策略，再把胜出策略重新部署到在线发现中持续扩充模拟器池。在 4 个领域共 9 项任务上，Dream-RSI 取得了有竞争力的解质量并显著提升探索效率。",
    "learn": "对照“Agent 基础”中的树搜索与反馈循环，理解为什么将“执行智能体”与“可编程探索编排层”解耦，以及离线回放模拟怎样降低策略迭代的在线评测开销。",
    "sources": [
      {
        "title": "Dream-RSI (arXiv:2609.14858)",
        "url": "https://arxiv.org/abs/2609.14858"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-agent-foundations",
    "track": "rsi"
  },
  {
    "id": "frontier-harnessdev",
    "date": "2026.09.01",
    "label": "Agent Harness · ByteDance Seed",
    "title": "HarnessDev：大模型能否自己从零开发并演化 Agent Harness？",
    "teaser": "ByteDance Seed 将评测单位从单次任务输出升级为可运行的执行基础设施，系统检验模型的 Harness 创建与演化能力。",
    "lead": "固定模型权重、只改外部执行脚手架就可能大幅改变 Agent 表现，但模型本身是否具备“造脚手架与改脚手架”的能力一直缺少系统基准。ByteDance Seed 联合多所高校提出 HarnessDev，直接评测 LLM 构建和迭代可执行 Agent Harness 的能力与成本。",
    "change": "基准分为两个阶段：Creation 要求模型从极简种子和少量样例出发构建完整执行系统；Evolution 则依据下游执行反馈继续迭代自己造出的 Harness，并在隐藏测试集上同时衡量成功率与执行 token 成本。覆盖 6 个创建者大模型、4 个领域、5 项下游基准共 2,207 个独立实例的结果显示：自动生成的 Harness 在写作与机器学习实验上已能追平或超过人工参考实现，但在代码与搜索研究类任务上仍明显落后；演化阶段虽能带来增益，却不稳定且跨执行模型迁移能力有限。",
    "learn": "读完“Agent 基础”的执行循环后，试着把基准里的 Creation 与 Evolution 两阶段映射到实际工程：模型擅长搭原型，但在工具异常处理、成本控制与跨模型泛化上仍需严格回归验证。",
    "sources": [
      {
        "title": "HarnessDev (arXiv:2609.01437)",
        "url": "https://arxiv.org/abs/2609.01437"
      }
    ],
    "related": [
      "cs336"
    ],
    "category": "llm",
    "guideId": "llm-agent-foundations",
    "track": "agent-harness"
  },
  {
    "id": "frontier-camp2",
    "date": "2026.11.12",
    "label": "Agent 后训练 · JD.com / PKU（v2 修订）",
    "title": "CAMP-II：用原生文件操作和异步在线蒸馏解锁长程 Agent 记忆",
    "teaser": "京东与北京大学等提出 CAMG-II 与 CAMP-II，借助预训练自带的文件操作先验实现 2.97× 在线蒸馏增益。",
    "lead": "长程任务的历史很快超出上下文窗口，以往通过在线策略蒸馏（OPD）训练记忆控制往往依赖预训练从未见过的外挂压缩工具，导致教师无法有效指导、学生也采不到高质量记忆动作。京东、北京大学与香港科技大学等提出 CAMG-II 环境套件与 CAMP-II 后训练方法（v1 发于 2026.11.10，v2 修订于 2026.11.12）。",
    "change": "CAMG-II 横跨购物、编程、AutoResearch、通用与视觉五大长程环境，为每个环境配备普通 Bash 与跨上下文保留的工作区，让策略直接创建、修改、检索和复用文件作为持久记忆；CAMP-II 采用全异步 OPD，在五类环境上联合训练单一策略，从具备文件操作先验的冻结教师模型迁移行为。结果显示，CAMP-II 在 CAMG-II 上取得最强 OPD 基线 2.97 倍的增益，并能泛化至 Terminal-Bench 2.1 与 SWE-Bench Pro V2。",
    "learn": "对照“Agent 前沿”中的长期记忆与 CompactionRL 思考：把记忆接口对齐到模型预训练熟悉的文件读写原语，为什么比新造专用工具更容易在后训练里学出来。",
    "sources": [
      {
        "title": "CAMP-II v2 (arXiv:2611.14009)",
        "url": "https://arxiv.org/abs/2611.14009"
      }
    ],
    "related": [
      "cs336",
      "hf-dpo"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-nvidia-agent-midtraining",
    "date": "2026.10.15",
    "label": "Agent 后训练 · NVIDIA",
    "title": "为 Agent 后训练筑基：NVIDIA 公开 256K 上下文 Midtraining 配方",
    "teaser": "NVIDIA 系统公开介于预训练与 SFT/RL 之间的中训配方，兼顾长上下文代码演化与跨 Harness 稳健性。",
    "lead": "预训练通常上下文偏短且几乎不含 Agent 交互，而过长的合成 SFT 又会损伤后续 RL 可训练性。NVIDIA 公开面向 Agent 后训练的开放 Midtraining 配方，在两款不同规模的 Nemotron 模型上系统给出消融与评测方法。",
    "change": "该中训阶段在 256K 上下文长度下训练数百 B token，混合打包代码仓库、Pull Request、提交历史、构建日志等真实软件工程数据与少量 Agent 轨迹。在相同完整 SFT 之后，500B 中训 token 让 Nemotron 3.5 Lightning 在 SWE-bench Verified（60.7 → 64.5）、Multilingual（55.8 → 62.8）和 Pro（32.0 → 35.5）全面提升；280B token 让 Nemotron 3.5 Super 在 DeepSWE 从 11.7 升至 15.7、SWE-bench Verified 从 72.9 升至 74.3，并增强跨 Agent Harness 的稳健性。",
    "learn": "结合“预训练、SFT、LoRA 与偏好优化各在改什么”理解：为什么不能指望 SFT 单独补齐长程交互能力，以及怎样用固定短 SFT 协议替代失真的基座代理指标。",
    "sources": [
      {
        "title": "Priming Base Models for Agentic Post-Training (arXiv:2610.22019)",
        "url": "https://arxiv.org/abs/2610.22019"
      }
    ],
    "related": [
      "cs336",
      "hf-dpo"
    ],
    "category": "llm",
    "guideId": "llm-post-training",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-mosaic-rl",
    "date": "2026.10.15",
    "label": "Agent 后训练 · Huawei",
    "title": "Mosaic：面向多会话上下文压缩与子代理分支的 Agentic RL",
    "teaser": "华为与香港科技大学提出无 Critic 分层优化，消除单会话 RL 训练假设与真实多会话执行之间的错配。",
    "lead": "现有 Agentic RL 大多假设单条轨迹始终在一个连续累积的上下文会话里完成，但真实 Agent 广泛使用上下文压缩与子代理分支（subagent forking），使一条轨迹跨越多个会话。华为基础模型实验室与香港科技大学团队由此提出多会话 Agentic RL 设定与 Mosaic 算法。",
    "change": "相比把整条轨迹优势粗暴广播到所有会话的做法，Mosaic 采用无 Critic 的分层信用分配：在轨迹层将 session 消耗信号纳入优势估计，在会话层依据估计的边际贡献塑形各会话优势。基于 Qwen3.5-4B 在 BrowseComp 上的实验表明，Mosaic 在上下文压缩和子代理分支两种场景下均优于优势广播基线，同时平均消耗更少会话数。",
    "learn": "结合“Agent 前沿”与 CompactionRL 观察：当一个任务拆成多个独立上下文窗口执行时，训练信号如何既奖励最终成功、又区分哪些子会话真正贡献了边际信息。",
    "sources": [
      {
        "title": "Mosaic (arXiv:2610.22174)",
        "url": "https://arxiv.org/abs/2610.22174"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-rti-agent-rl",
    "date": "2026.10.12",
    "label": "Agent 后训练 · Alibaba Group（v2 修订）",
    "title": "Rollout-Time Intervention：用采样期干预突破 Agent RL 的能力天花板",
    "teaser": "阿里巴巴团队在采样过程中引入评测准则纠正失败轨迹，经分布偏移过滤后稳定推高策略能力边界。",
    "lead": "Agent 强化学习长期受限于 on-policy 探索瓶颈：一旦任务超出模型当前能力边界，成功轨迹极度稀疏，训练往往停滞甚至塌缩。阿里巴巴 Token Hub 与高德团队联合香港科技大学（广州）提出采样期干预技术 RTI（v1 发于 2026.10.09，v2 修订于 2026.10.12）。",
    "change": "RTI 在 rollout 阶段利用奖励侧的评测准则（evaluation rubrics）实时介入，将原本失败的探索轨迹扭转为成功样本，从而为策略极少独立解出的难题提供有效学习信号；针对干预轨迹天然带来的 off-policy 风险，方法通过过滤分布偏移过大的轨迹保持优化稳定。五项基准实验显示，RTI 持续优于常规 RL 基线，使后训练策略显著突破原有能力上限。",
    "learn": "读“预训练、SFT、LoRA 与偏好优化”与 RL 章节时，重点对照纯 on-policy 采样与带分布过滤的 off-policy 引导轨迹在探索效率与稳定性之间的权衡。",
    "sources": [
      {
        "title": "Rollout-Time Intervention v2 (arXiv:2610.13438)",
        "url": "https://arxiv.org/abs/2610.13438"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-post-training",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-vhd-play",
    "date": "2026.09.23",
    "label": "Agent 后训练 · Alibaba Group",
    "title": "VHD-Play：从可解数学机制反向生成低成本、可验证的 Agentic RL 环境",
    "teaser": "阿里巴巴团队以每环境几美分的成本合成 3,300 个有状态工具环境，训练 35B 模型在电商长程基准反超更大旗舰。",
    "lead": "扩展 Agentic RL 的关键瓶颈之一是构造多样、有状态且评分精确的交互环境。阿里巴巴 Token Foundry 联合佐治亚理工学院提出 VHD-Play，反转“先建环境再补规则”的常规流水线，从源头保证环境动力学与轨迹评分严格对齐。",
    "change": "流水线先采样并求解隐藏数学机制，再由语料驱动的 setter 将决策过程渲染为可执行的有状态工具接口，使动力学与参考评分同源生成，最终以单个环境几美分的成本构建 3,300 个多样环境。仅在 3 类机制上训练 Qwen3.6-35B-A3B，就将其五类诊断平均分从 0.204 提升至 0.815，并迁移到 8 类未见机制及通用函数调用、旅行规划与 365 天电商基准（全程零破产并超过 Qwen3.7-Max）。",
    "learn": "对照 ToolVerse 一起读：关注作者通过对比“纯文字题”与“有状态隐藏参数环境”得出的结论——大部分可学习的能力差距来自有状态交互本身，而非静态解题。",
    "sources": [
      {
        "title": "Verifiable Hidden Dynamics Play (arXiv:2609.27321)",
        "url": "https://arxiv.org/abs/2609.27321"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-agent-lightning",
    "date": "2026.08.18",
    "label": "Agent 后训练 · Microsoft",
    "title": "Agent Lightning v1.0：让部署态 Agent Harness 直接参与强化学习",
    "teaser": "微软提出 Harnessed Agentic RL 范式与约 3,500 行轻量框架，仅用 6K 样本令 Qwen3.5-9B 在 SWE-bench Verified 提升 14.6 分。",
    "lead": "传统 Agentic RL 往往需要把 Agent 重写进训练引擎内部，导致训练与真实部署脚手架脱节。微软团队提出 Harnessed Agentic RL 范式并发布 Agent Lightning v1.0，通过解耦的 LLM 端点代理让任意现成 Agent Harness 直接接入强化学习后训练。",
    "change": "在这种范式下，部署态 Harness 继续掌控环境交互循环，而训练引擎仅通过代理观测请求—响应序列；框架以约 3,500 行代码系统攻克由此引发的重分词（retokenization）、样本合并、优势计算、损失归一化与后端调度问题。在完整可复现的编程 Agent RL 流程中，仅凭 6K 训练样本与适中算力，即将 Qwen3.5-9B 在 SWE-bench Verified 上的通过率从 41.8% 提升至 56.4%（+14.6 个百分点）。",
    "learn": "把本篇与 Agent Harness 专题连起来看：理解“推理时的脚手架架构”和“后训练时的 RL 引擎”如何通过代理层解耦，避免维护两套不一致的交互循环。",
    "sources": [
      {
        "title": "Agent Lightning v1.0 (arXiv:2608.17528)",
        "url": "https://arxiv.org/abs/2608.17528"
      }
    ],
    "related": [
      "cs336",
      "stanford-cs224r"
    ],
    "category": "llm",
    "guideId": "llm-post-training",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-compactionrl",
    "date": "2026.10.01",
    "label": "Agent · 论文修订",
    "title": "上下文压缩成为可训练的动作",
    "teaser": "CompactionRL 把摘要与执行共同放入任务奖励。",
    "lead": "长任务的瓶颈包括能否保留恢复执行所需的状态。CompactionRL 在固定峰值上下文下学习摘要生成。",
    "change": "摘要 token 参与 PPO 优化，按 token 归一化损失，并对跨片段优势做位置修正；实验比较摘要损失和压缩训练的消融。",
    "learn": "先读“长期 Agent”专题，用标定任务的状态快照测试路径、单位和失败尝试是否能被恢复。",
    "sources": [
      {
        "title": "CompactionRL v2",
        "url": "https://arxiv.org/html/2607.05378v2"
      }
    ],
    "related": [
      "cs336",
      "openvla"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-post-training"
  },
  {
    "id": "frontier-tts-evaluation",
    "date": "2026.08.31",
    "label": "推理 · 论文修订",
    "title": "更多候选怎样变成更好的最终答案",
    "teaser": "把候选发现率与选择器的实际正确率分别测量。",
    "lead": "Test-Time Scaling in Reasoning LLMs 将推理预算分为单路径延长、候选采样与前缀搜索，强调完整推理协议。",
    "change": "使用固定候选池重放不同选择器，区分生成候选与选择答案的收益，并记录验证与采样成本。",
    "learn": "读“推理时计算”专题，运行四候选算例，再按相同预算比较投票、评分和程序验证。",
    "sources": [
      {
        "title": "Test-Time Scaling v2",
        "url": "https://arxiv.org/html/2608.04001v2"
      }
    ],
    "related": [
      "cs336"
    ],
    "category": "llm",
    "guideId": "llm-test-time-compute",
    "track": "reasoning-multimodal"
  },
  {
    "id": "frontier-qwen-hybrid",
    "date": "2026.08.26",
    "label": "架构 · 开放权重",
    "title": "递归状态与稀疏注意力共同管理历史",
    "teaser": "Qwen3.8-Flash-Next 的 GDN + QSA 混合设计。",
    "lead": "官方架构把压缩状态、微块索引、多分支残差与 N-gram embedding 组合到多模态 MoE 中。",
    "change": "历史可以被压缩到状态，也可以按需读取选中的块；两种路径在长上下文中提供不同的信息访问方式。",
    "learn": "先计算 KV 内存，再运行“长上下文的结构变化”中的选块与缓存算例。",
    "sources": [
      {
        "title": "Qwen 官方仓库",
        "url": "https://github.com/QwenLM/Qwen3.8-Flash-Next"
      }
    ],
    "related": [
      "cs336",
      "clip"
    ],
    "category": "llm",
    "guideId": "llm-hybrid-multimodal",
    "track": "loop-arch"
  },
  {
    "id": "frontier-gemini-long-work",
    "date": "2026.09.30",
    "label": "长任务 · 分阶段开放",
    "title": "长轨迹推理把评估推向完整工作流",
    "teaser": "Gemini 4 Argon 强调持续的软件与知识工作任务。",
    "lead": "Google 的发布说明将长时序、多步骤工作流作为重点，并公布 1M 输出 token 上限。",
    "change": "更长输出预算让单轨迹推理成为系统设计的一部分：停止条件、工具反馈和中间产物需要共同评估。当前经 Fairwind 分阶段提供。",
    "learn": "把发布展示转成可复现问题：同一任务固定总 token 与工具调用预算，测完成率、可验证产物和总耗时。",
    "sources": [
      {
        "title": "Google 官方发布",
        "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/"
      }
    ],
    "related": [
      "cs336"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "reasoning-multimodal"
  },
  {
    "id": "mem-memory",
    "date": "2026.03.03",
    "label": "记忆 · 长任务",
    "title": "MEM：短时视频与长时语言记忆怎样配合",
    "teaser": "同一个画面，可能对应不同的任务状态。记忆让动作选择带上刚才发生过的事。",
    "lead": "MEM 将近期视觉历史与长期语言记录组合起来，为 VLA 提供跨动作、跨子任务的上下文。可以把它理解成两个不同粒度的缓存：细节保留动作过程，摘要保留已经确认的事件。",
    "change": "研究将“看当前画面选动作”扩展为结合长短时历史作决策。关键阅读点是记忆如何压缩、何时更新、如何进入策略，以及失败后行为是否改变。",
    "learn": "先运行站内“长任务的系统结构”中的左右抽屉实验，再在 MEM 架构图里定位 video encoder 与 language memory。比较移除其中一项后，哪些任务会丢失运动细节，哪些会忘记较早事件。",
    "sources": [
      {
        "title": "Physical Intelligence · MEM",
        "url": "https://www.pi.website/research/memory"
      }
    ],
    "related": [
      "openpi",
      "pi-recap",
      "pi07"
    ],
    "category": "embodied",
    "guideId": "memory-world-handbook",
    "track": "embodied-policy"
  },
  {
    "id": "rlt-online",
    "date": "2026.03.19",
    "label": "在线学习 · 动作适配",
    "title": "RLT：把 VLA 表示接到小型在线强化学习器",
    "teaser": "通用模型提供表征与参考动作，快速更新的小模型负责改进精细操作。",
    "lead": "RLT 用一个紧凑 RL token 汇总 VLA 内部表征，再让 actor 和 critic 在这个表示上学习。动作策略接收 VLA 的参考动作，利用在线经验修正动作块。",
    "change": "适配重点从更新整个大模型，转到复用冻结表示并学习小型策略。阅读时沿着 observation、RL token、actor、critic、replay buffer 追踪一次数据流。",
    "learn": "把一次插入任务拆成“接近目标”和“接触后微调”。写出第二段需要的状态、动作、奖励与终止条件，再对照论文如何保留 VLA 先验。用相同起始条件比较成功次数、重试次数和完成时间。",
    "sources": [
      {
        "title": "Physical Intelligence · RLT",
        "url": "https://www.pi.website/research/rlt"
      }
    ],
    "related": [
      "pi-recap",
      "openpi",
      "stanford-cs224r"
    ],
    "category": "embodied",
    "guideId": "memory-world-handbook",
    "track": "embodied-policy"
  },
  {
    "id": "cosmos3-world",
    "date": "2026.06.01",
    "label": "世界模型 · 多模态",
    "title": "Cosmos 3：把理解、预测与动作放进同一框架",
    "teaser": "读世界模型，先分清它是在生成未来画面、恢复过去动作，还是直接预测下一段控制。",
    "lead": "Cosmos 3 的论文首发于 2026 年 6 月 1 日，采用统一 mixture-of-transformers 框架处理语言、图像、视频和动作。官方项目同时展示策略、正向动力学与逆向动力学等任务。",
    "change": "共享多模态模型可以服务于不同输入输出组合：观测加动作预测未来，前后观测恢复动作，图像加指令生成控制。接口决定了模型在机器人系统中承担的职责。",
    "learn": "从项目页的 Forward Dynamics 与 Inverse Dynamics 两节开始，各画一份输入输出表。再用站内一维预测算例理解“提出候选—预测—评分—执行—重新观察”，最后回论文检查动作条件和多步预测的评测。",
    "sources": [
      {
        "title": "Cosmos 3 官方项目",
        "url": "https://research.nvidia.com/labs/cosmos-lab/cosmos3/"
      },
      {
        "title": "Cosmos 3 论文与版本日期",
        "url": "https://arxiv.org/abs/2606.02800"
      }
    ],
    "related": [
      "isaac-lab",
      "groot17",
      "mit-flow-diffusion"
    ],
    "category": "embodied",
    "guideId": "memory-world-handbook",
    "track": "embodied-world-sim"
  },
  {
    "id": "multimodal-transfer",
    "category": "llm",
    "guideId": "unified-multimodal",
    "date": "2026.07.05",
    "label": "统一多模态 · 能力迁移",
    "title": "理解与生成怎样共享一种能力",
    "teaser": "从计数、空间关系和文字任务，看理解训练是否能改进生成。",
    "lead": "统一模型把理解和生成放进同一系统后，还要解释两类任务的学习关系。Transferability 研究通过受控实验，检查一侧学到的能力能否迁移到另一侧。",
    "change": "论文在计数、空间关系与文字能力上比较不同架构；完全共享骨干与统一视觉编码器的模型表现出更一致的跨任务迁移。架构中的共享方式因此成为关键变量。",
    "learn": "共享参数、视觉表示与联合训练目标共同影响迁移。",
    "sources": [
      {
        "title": "Transferability Between Understanding and Generation",
        "url": "https://arxiv.org/abs/2607.04423"
      }
    ],
    "related": [
      "clip",
      "mit-flow-diffusion"
    ],
    "track": "reasoning-multimodal"
  },
  {
    "id": "frontier-toolverse",
    "date": "2026.07.17",
    "label": "Agent · 环境与强化学习",
    "title": "ToolVerse：工具调用怎样成为可训练的长任务",
    "teaser": "有状态环境、工具依赖图与逐轮奖励，把调用顺序和长期反馈接起来。",
    "lead": "ToolVerse 从工具定义生成可执行的 mock 环境，用依赖图构造多轮任务，并检查轨迹是否符合工具与状态规则。",
    "change": "TARA 同时结合当前轮的相对正确性与后续回报，研究更细的信用分配怎样帮助多轮工具使用。",
    "learn": "站内精读从环境状态、参数依赖、黄金轨迹与优势信号四个接口拆解方法，并接回 ReAct 的执行循环。",
    "sources": [
      {
        "title": "ToolVerse · 原论文",
        "url": "https://arxiv.org/html/2607.15660v1"
      }
    ],
    "related": [
      "cs336"
    ],
    "category": "llm",
    "guideId": "llm-agent-memory",
    "track": "agent-post-training"
  }
];
